"use client";

import {
  useActionState,
  useState,
  useRef,
  useEffect,
  useTransition,
} from "react";
import {
  createNewsAction,
  updateNewsAction,
  requestNewsPhotoUploadsAction,
  generateNewsDraftAction,
  requestGenerationPhotoUploadsAction,
} from "@/app/actions/news";
import {
  PenLine,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  ImagePlus,
  Instagram,
  Sparkles,
  AlertTriangle,
} from "lucide-react";
import RichTextEditor from "./RichTextEditor";
import { formatBytes } from "@/lib/formatBytes";

const CATEGORIAS = process.env.NEXT_PUBLIC_NEWS_CATEGORIES?.split(",") || [];
const MAX_PX = 1920;
const QUALITY = 0.82;
const MAX_CONTENT_LENGTH = 18000;
const MAX_PHOTOS = 20;
const MAX_INSTAGRAM_PHOTOS = 10;
const MAX_INSTAGRAM_CAPTION = 2000;
const MAX_CONTEXT_LENGTH = 8000;
const GENERATION_PHOTOS = 6;
const THUMB_PX = 768;

// Miniatura JPEG para o Claude "ver" as fotos sem enviar o arquivo inteiro.
async function makeThumbnail(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, THUMB_PX / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.7);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

async function compressImage(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      let { width, height } = img;
      const scale = Math.min(1, MAX_PX / Math.max(width, height));
      width = Math.round(width * scale);
      height = Math.round(height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);

      const toFile = (blob, type, ext) =>
        new File([blob], file.name.replace(/\.[^.]+$/, `.${ext}`), { type });

      // Safari não gera WebP e devolve PNG (bem maior); nesse caso usa JPEG.
      canvas.toBlob(
        (webp) => {
          if (webp?.type === "image/webp")
            return resolve(toFile(webp, "image/webp", "webp"));
          canvas.toBlob(
            (jpeg) =>
              resolve(jpeg ? toFile(jpeg, "image/jpeg", "jpg") : file),
            "image/jpeg",
            QUALITY,
          );
        },
        "image/webp",
        QUALITY,
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file); // fallback: envia original sem comprimir
    };

    img.src = url;
  });
}

export default function NewsForm({
  memberLodges = [],
  hasGobPosition = false,
  initialOpen = false,
  news = null,
  onSaved,
  isCommunicationSecretary = false,
  existingPhotos = [],
}) {
  const [formKey, setFormKey] = useState(0);
  return (
    <NewsFormInner
      key={formKey}
      onReset={() => setFormKey((k) => k + 1)}
      memberLodges={memberLodges}
      hasGobPosition={hasGobPosition}
      initialOpen={initialOpen}
      news={news}
      onSaved={onSaved}
      isCommunicationSecretary={isCommunicationSecretary}
      existingPhotos={existingPhotos}
    />
  );
}

function NewsFormInner({
  onReset,
  memberLodges,
  hasGobPosition,
  initialOpen = false,
  news,
  onSaved,
  isCommunicationSecretary,
  existingPhotos,
}) {
  const isEdit = !!news;
  const [open, setOpen] = useState(initialOpen);
  const [state, formAction] = useActionState(
    isEdit ? updateNewsAction : createNewsAction,
    null,
  );
  const [submitting, startTransition] = useTransition();
  const [summaryLen, setSummaryLen] = useState(news?.summary?.length ?? 0);
  const [previews, setPreviews] = useState([]);
  const [coverName, setCoverName] = useState("");
  const [compressing, setCompressing] = useState(false);
  const [editorContent, setEditorContent] = useState(news?.content ?? "");
  const [contentLen, setContentLen] = useState(news?.content?.length ?? 0);
  const [photoError, setPhotoError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  // Instagram (só para o Secretário de Comunicação e Informática). Na criação
  // a seleção guarda o nome da foto; na edição, a chave no R2. A ordem do
  // array é a ordem do carrossel.
  const [igPublish, setIgPublish] = useState(!!news?.instagram_publish);
  const [igSelection, setIgSelection] = useState(() => {
    const existing = new Set(existingPhotos.map((p) => p.key));
    return (news?.instagram_photo_keys ?? []).filter((k) => existing.has(k));
  });
  const [igError, setIgError] = useState(null);
  const [igCaption, setIgCaption] = useState(news?.instagram_caption ?? "");
  // Geração com o Claude (só na criação, só para o Secretário).
  const formRef = useRef(null);
  const [editorKey, setEditorKey] = useState(0);
  const [genContext, setGenContext] = useState("");
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState(null);
  const [genAlerts, setGenAlerts] = useState(null);
  const objectUrlsRef = useRef([]);
  const compressedFilesRef = useRef([]);
  const SUMMARY_MAX = 160;

  const pending = submitting || compressing || uploading || generating;
  const categorias = hasGobPosition
    ? CATEGORIAS
    : CATEGORIAS.filter((c) => c !== "GOB-PI");

  useEffect(() => {
    if (state?.success && isEdit) onSaved?.();
  }, [state?.success, isEdit, onSaved]);

  useEffect(() => {
    if (state?.field) {
      const el = document.querySelector(`[name="${state.field}"]`);
      el?.focus();
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [state]);

  const submitted = state?.values;

  function val(name, fallback = "") {
    if (submitted && submitted[name] !== undefined)
      return submitted[name] ?? fallback;
    return news?.[name] ?? fallback;
  }

  function cls(base) {
    return (name) =>
      `${base} ${state?.field === name ? "border-red-400 focus:ring-red-100 focus:border-red-400" : ""}`;
  }
  const fieldClass = cls(
    "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold transition-colors bg-white",
  );

  function handleClose() {
    if (isEdit) onSaved?.();
    else setOpen(false);
  }

  useEffect(() => {
    return () => objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  async function handlePhotosChange(e) {
    objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    const files = Array.from(e.target.files ?? []);
    setIgSelection([]);

    if (files.length === 0) {
      setPhotoError(null);
      setPreviews([]);
      setCoverName("");
      compressedFilesRef.current = [];
      return;
    }

    if (files.length > MAX_PHOTOS) {
      setPhotoError(`Selecione no máximo ${MAX_PHOTOS} fotos.`);
      e.target.value = "";
      setPreviews([]);
      setCoverName("");
      compressedFilesRef.current = [];
      return;
    }

    setPhotoError(null);
    setCompressing(true);
    const compressed = await Promise.all(files.map(compressImage));

    const next = compressed.map((f) => ({
      name: f.name,
      url: URL.createObjectURL(f),
      size: f.size,
    }));

    objectUrlsRef.current = next.map((p) => p.url);
    compressedFilesRef.current = compressed;
    setPreviews(next);
    setCoverName(next[0]?.name ?? "");
    setCompressing(false);
  }

  async function handleGenerate() {
    if (pending) return;
    setGenError(null);
    setGenerating(true);
    try {
      const form = formRef.current;
      const thumbs = (
        await Promise.all(
          compressedFilesRef.current.slice(0, GENERATION_PHOTOS).map(makeThumbnail),
        )
      ).filter(Boolean);

      // Miniaturas vão direto ao R2; a action recebe só as chaves.
      let photoKeys = [];
      if (thumbs.length > 0) {
        const up = await requestGenerationPhotoUploadsAction({
          count: thumbs.length,
        });
        if (up?.error) {
          setGenError(up.error);
          return;
        }
        await Promise.all(
          up.uploads.map(async ({ url, contentType }, i) => {
            const r = await fetch(url, {
              method: "PUT",
              headers: { "Content-Type": contentType },
              body: thumbs[i],
            });
            if (!r.ok) throw new Error(`Upload falhou (${r.status})`);
          }),
        );
        photoKeys = up.uploads.map((u) => u.key);
      }

      const res = await generateNewsDraftAction({
        context: genContext,
        lodge_id: form?.elements.lodge_id?.value || null,
        category: form?.elements.category?.value || null,
        photoKeys,
      });
      if (res?.error) {
        setGenError(res.error);
        return;
      }

      const { draft } = res;
      if (form) {
        form.elements.title.value = draft.title;
        form.elements.summary.value = draft.summary;
        form.elements.keywords.value = draft.keywords.join(", ");
      }
      setSummaryLen(draft.summary.length);
      setEditorContent(draft.content);
      setContentLen(draft.content.length);
      setEditorKey((k) => k + 1); // remonta o editor com o texto gerado
      setIgCaption(draft.instagramCaption);
      setGenAlerts(draft.alerts);
    } catch (err) {
      console.error(err);
      setGenError("Falha ao gerar a notícia. Tente novamente.");
    } finally {
      setGenerating(false);
    }
  }

  // Fotos vão direto do navegador para o R2 (URL pré-assinada); a server
  // action recebe só as chaves. Evita o WAF e o limite de corpo do proxy.
  async function uploadPhotos(lodgeId) {
    const files = compressedFilesRef.current;
    const coverIndex = Math.max(
      0,
      files.findIndex((f) => f.name === coverName),
    );
    const res = await requestNewsPhotoUploadsAction({
      lodge_id: lodgeId,
      coverIndex,
      files: files.map((f) => ({ name: f.name, type: f.type, size: f.size })),
    });
    if (res?.error) throw new Error(res.error);

    await Promise.all(
      res.uploads.map(async ({ url, contentType }, i) => {
        const r = await fetch(url, {
          method: "PUT",
          headers: { "Content-Type": contentType },
          body: files[i],
        });
        if (!r.ok) throw new Error(`Upload falhou (${r.status})`);
      }),
    );

    return {
      newsId: res.newsId,
      keys: res.uploads.map((u) => u.key),
      coverKey: res.coverKey,
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (pending) return;
    const formData = new FormData(e.currentTarget);
    formData.set("content", editorContent);
    formData.delete("photos");
    formData.delete("cover_name");
    setUploadError(null);
    setIgError(null);

    if (isCommunicationSecretary && igPublish && igSelection.length === 0) {
      setIgError("Selecione ao menos uma foto para o Instagram.");
      return;
    }
    if (isCommunicationSecretary && isEdit && igPublish)
      formData.set("instagram_photo_keys", JSON.stringify(igSelection));

    if (!isEdit && compressedFilesRef.current.length > 0) {
      setUploading(true);
      try {
        const { newsId, keys, coverKey } = await uploadPhotos(
          formData.get("lodge_id")?.toString() || null,
        );
        formData.set("news_id", newsId);
        formData.set("photo_keys", JSON.stringify(keys));
        formData.set("cover_key", coverKey);
        if (isCommunicationSecretary && igPublish) {
          const names = compressedFilesRef.current.map((f) => f.name);
          formData.set(
            "instagram_photo_keys",
            JSON.stringify(igSelection.map((n) => keys[names.indexOf(n)])),
          );
        }
      } catch (err) {
        console.error(err);
        setUploadError(
          err.message?.startsWith("Upload falhou")
            ? "Falha ao enviar as fotos. Verifique sua conexão e tente novamente."
            : err.message || "Falha ao enviar as fotos. Tente novamente.",
        );
        return;
      } finally {
        setUploading(false);
      }
    }

    startTransition(() => formAction(formData));
  }

  if (state?.success && !isEdit) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-sm w-full mx-4">
          <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
          <h3 className="font-serif font-bold text-primary text-xl mb-2">
            Notícia publicada!
          </h3>
          <p className="text-gray-500 text-sm mb-6">
            Sua notícia foi enviada com sucesso e estará disponível em breve.
          </p>
          <button
            onClick={onReset}
            className="w-full px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
          >
            Ok
          </button>
        </div>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-5 py-3 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
      >
        <PenLine size={15} />
        Nova Notícia
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="bg-gray-50 rounded-2xl border border-gray-200 p-6 space-y-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-serif font-bold text-primary text-lg">
          {isEdit ? "Editar Notícia" : "Nova Notícia"}
        </h3>
        <button
          type="button"
          onClick={handleClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {(uploadError || state?.error) && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-600 text-sm">
          <AlertCircle size={15} className="flex-shrink-0" />
          {uploadError || state.error}
        </div>
      )}

      {isEdit && <input type="hidden" name="id" value={news.id} />}

      {!isEdit && isCommunicationSecretary && (
        <div className="rounded-xl border border-gold/40 bg-gold/5 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-gold" />
            <span className="text-sm font-semibold text-primary">
              Gerar notícia com o Claude
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Descreva o que aconteceu: o quê, quem (nomes e cargos), quando e
            onde. Selecione as fotos antes para o Claude considerá-las. O
            texto gerado preenche os campos abaixo para você revisar.
          </p>
          <textarea
            value={genContext}
            onChange={(e) => setGenContext(e.target.value)}
            rows={5}
            maxLength={MAX_CONTEXT_LENGTH}
            placeholder="Ex.: Sessão magna de iniciação na A∴R∴L∴S∴ ... no dia ..., presidida pelo Venerável Mestre ..."
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold bg-white resize-y"
          />
          {genError && (
            <p className="text-xs text-red-500">{genError}</p>
          )}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-gray-400">
              {previews.length > 0
                ? `${Math.min(previews.length, GENERATION_PHOTOS)} foto(s) serão enviadas ao Claude`
                : "Nenhuma foto selecionada"}
            </span>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={pending || genContext.trim().length < 20}
              className="flex items-center gap-2 px-4 py-2 bg-gold text-white rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {generating ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} />
              )}
              {generating ? "Gerando…" : "Gerar texto"}
            </button>
          </div>
          {genAlerts && genAlerts.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-1">
                <AlertTriangle size={13} /> Confira antes de publicar
              </p>
              <ul className="list-disc pl-5 text-xs text-amber-800 space-y-0.5">
                {genAlerts.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          )}
          {genAlerts && genAlerts.length === 0 && (
            <p className="text-xs text-gray-500">
              Texto gerado. Revise todos os campos antes de publicar.
            </p>
          )}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Título <span className="text-red-400">*</span>
        </label>
        <input
          name="title"
          type="text"
          required
          defaultValue={val("title")}
          placeholder="Título da notícia"
          className={fieldClass("title")}
        />
      </div>

      {isEdit ? (
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            Publicado como
          </label>
          <p className="text-sm text-gray-500 bg-white border border-gray-200 rounded-lg px-4 py-2.5">
            {news.lodge_name ?? "GOB-PI"}
          </p>
        </div>
      ) : (
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            Publicar como
          </label>
          <select
            name="lodge_id"
            defaultValue={val("lodge_id")}
            className={fieldClass("lodge_id")}
          >
            {hasGobPosition && <option value="">GOB-PI</option>}
            {memberLodges.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Categoria
        </label>
        <select
          name="category"
          defaultValue={val("category")}
          className={fieldClass("category")}
        >
          <option value="">Sem categoria</option>
          {categorias.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Resumo
          </label>
          <span
            className={`text-xs ${summaryLen > SUMMARY_MAX ? "text-red-500 font-semibold" : "text-gray-400"}`}
          >
            {summaryLen}/{SUMMARY_MAX}
          </span>
        </div>
        <textarea
          name="summary"
          rows={2}
          maxLength={SUMMARY_MAX}
          defaultValue={val("summary")}
          placeholder="Breve descrição da notícia (aparece nos cards)"
          onChange={(e) => setSummaryLen(e.target.value.length)}
          className={`${fieldClass("summary")} resize-y`}
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Conteúdo
          </label>
          <span
            className={`text-xs ${contentLen > MAX_CONTENT_LENGTH ? "text-red-500 font-semibold" : "text-gray-400"}`}
          >
            {contentLen.toLocaleString("pt-BR")}/
            {MAX_CONTENT_LENGTH.toLocaleString("pt-BR")}
          </span>
        </div>
        <div
          className={
            state?.field === "content" ? "rounded-lg ring-2 ring-red-200" : ""
          }
        >
          <RichTextEditor
            key={editorKey}
            content={editorContent}
            onChange={(html) => {
              setEditorContent(html);
              setContentLen(html.length);
            }}
            placeholder="Escreva o conteúdo da notícia aqui…"
            maxLength={MAX_CONTENT_LENGTH}
          />
        </div>
      </div>

      {/* Upload de fotos */}
      {!isEdit && (
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
            Fotos
            {previews.length > 0 && (
              <span className="ml-1 normal-case font-normal text-gray-400">
                - clique na foto para definir a capa
              </span>
            )}
          </label>

          <label
            className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl p-5 cursor-pointer transition-colors bg-white ${
              compressing
                ? "border-gold/50 bg-gold/5"
                : "border-gray-200 hover:border-gold hover:bg-gold/5"
            }`}
          >
            {compressing ? (
              <>
                <Loader2 size={22} className="text-gold animate-spin" />
                <span className="text-sm text-gold font-medium">
                  Comprimindo imagens…
                </span>
              </>
            ) : (
              <>
                <ImagePlus size={22} className="text-gray-300" />
                <span className="text-sm text-gray-400">
                  Clique para selecionar fotos
                </span>
                <span className="text-xs text-gray-300">
                  JPG, PNG ou WebP · comprimidas automaticamente
                </span>
              </>
            )}
            <input
              type="file"
              name="photos"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotosChange}
              className="sr-only"
            />
          </label>

          {photoError && (
            <p className="text-xs text-red-500 mt-2">{photoError}</p>
          )}

          {previews.length > 0 && (
            <>
              <input type="hidden" name="cover_name" value={coverName} />
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3">
                {previews.map((p) => {
                  const isCover = p.name === coverName;
                  return (
                    <button
                      key={p.name}
                      type="button"
                      onClick={() => setCoverName(p.name)}
                      className={`relative rounded-lg overflow-hidden border-2 transition-all focus:outline-none ${
                        isCover
                          ? "border-gold shadow-md ring-1 ring-gold/30"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <img
                        src={p.url}
                        alt={p.name}
                        className="w-full h-24 object-cover"
                      />
                      <div
                        className={`absolute inset-x-0 bottom-0 py-1 text-center text-xs font-semibold ${
                          isCover
                            ? "bg-gold text-white"
                            : "bg-black/40 text-white/80"
                        }`}
                      >
                        {isCover ? "★ Capa" : "Capa"}
                      </div>
                      <div className="absolute top-1 right-1 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded">
                        {formatBytes(p.size)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {isCommunicationSecretary && (
        <InstagramSection
          checked={igPublish}
          onCheckedChange={(v) => {
            setIgPublish(v);
            setIgError(null);
          }}
          photos={
            isEdit
              ? existingPhotos.map((p) => ({ id: p.key, url: p.url, label: p.alt }))
              : previews.map((p) => ({ id: p.name, url: p.url, label: p.name }))
          }
          caption={igCaption}
          onCaptionChange={setIgCaption}
          selection={igSelection}
          onSelectionChange={(next) => {
            setIgSelection(next);
            setIgError(null);
          }}
          error={igError || (state?.field === "instagram_publish" ? state.error : null)}
          emptyHint={
            isEdit
              ? "Esta notícia não tem fotos para publicar no Instagram."
              : "Adicione fotos acima para escolher quais vão para o Instagram."
          }
        />
      )}

      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Palavras-chave
          <span className="ml-1 normal-case font-normal text-gray-400">
            (separadas por vírgula)
          </span>
        </label>
        <input
          name="keywords"
          type="text"
          defaultValue={submitted?.keywords ?? news?.keywords?.join(", ") ?? ""}
          placeholder="maçonaria, GOB-PI, loja"
          className={fieldClass("keywords")}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-200">
        <button
          type="button"
          onClick={handleClose}
          className="px-4 py-2.5 text-sm text-gray-500 hover:text-primary transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={pending}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors"
        >
          {pending ? (
            <Loader2 size={14} className="animate-spin" />
          ) : isEdit ? (
            <Save size={14} />
          ) : (
            <PenLine size={14} />
          )}
          {compressing
            ? "Comprimindo…"
            : uploading
              ? "Enviando fotos…"
              : submitting
              ? "Enviando…"
              : isEdit
                ? "Salvar alterações"
                : "Publicar"}
        </button>
      </div>
    </form>
  );
}

// Marcação para publicar no Instagram: clicar numa foto a adiciona ao fim do
// carrossel; clicar de novo a remove e as seguintes sobem uma posição.
function InstagramSection({
  checked,
  onCheckedChange,
  caption,
  onCaptionChange,
  photos,
  selection,
  onSelectionChange,
  error,
  emptyHint,
}) {
  const full = selection.length >= MAX_INSTAGRAM_PHOTOS;

  function toggle(id) {
    if (selection.includes(id)) {
      onSelectionChange(selection.filter((s) => s !== id));
    } else if (!full) {
      onSelectionChange([...selection, id]);
    }
  }

  return (
    <div
      className={`rounded-xl border bg-white p-4 ${error ? "border-red-300" : "border-gray-200"}`}
    >
      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          name="instagram_publish"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 accent-primary"
        />
        <Instagram size={15} className="text-gray-500" />
        <span className="text-sm font-semibold text-primary">
          Publicar no Instagram do GOB-PI
        </span>
      </label>

      {checked && (
        <div className="mt-3">
          {photos.length === 0 ? (
            <p className="text-xs text-gray-400">{emptyHint}</p>
          ) : (
            <>
              <p className="text-xs text-gray-500 mb-2">
                Clique nas fotos na ordem em que devem aparecer no carrossel
                (máximo {MAX_INSTAGRAM_PHOTOS}). Selecionadas: {selection.length}
                /{MAX_INSTAGRAM_PHOTOS}
                {selection.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectionChange([])}
                    className="ml-2 text-gold hover:underline"
                  >
                    Limpar
                  </button>
                )}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {photos.map((p) => {
                  const pos = selection.indexOf(p.id);
                  const isSelected = pos !== -1;
                  const disabled = !isSelected && full;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggle(p.id)}
                      disabled={disabled}
                      aria-pressed={isSelected}
                      aria-label={
                        isSelected
                          ? `${p.label}: posição ${pos + 1} no carrossel`
                          : `Adicionar ${p.label} ao carrossel`
                      }
                      className={`relative rounded-lg overflow-hidden border-2 transition-all focus:outline-none ${
                        isSelected
                          ? "border-primary ring-1 ring-primary/30"
                          : "border-gray-200 hover:border-gray-300"
                      } ${disabled ? "opacity-40 cursor-not-allowed" : ""}`}
                    >
                      <img
                        src={p.url}
                        alt={p.label}
                        className="w-full h-20 object-cover"
                      />
                      {isSelected && (
                        <span className="absolute top-1 left-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-xs font-bold shadow">
                          {pos + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {checked && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Legenda
            </label>
            <span
              className={`text-xs ${caption.length > MAX_INSTAGRAM_CAPTION ? "text-red-500 font-semibold" : "text-gray-400"}`}
            >
              {caption.length.toLocaleString("pt-BR")}/
              {MAX_INSTAGRAM_CAPTION.toLocaleString("pt-BR")}
            </span>
          </div>
          <textarea
            name="instagram_caption"
            value={caption}
            onChange={(e) => onCaptionChange(e.target.value)}
            rows={6}
            maxLength={MAX_INSTAGRAM_CAPTION}
            placeholder="Deixe em branco para usar o título e o resumo. O link da notícia é adicionado automaticamente no final."
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-gold/30 focus:border-gold bg-white resize-y"
          />
        </div>
      )}

      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </div>
  );
}
