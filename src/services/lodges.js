import { lodgesRepository } from "infra/repository";
import { slugify } from "@/lib/slugify";

async function getAllLodges() {
  return await lodgesRepository.getAll();
}

async function getLodgeById(id) {
  return await lodgesRepository.findById(id);
}

// Se o chamador não informar um slug (caso comum de integrações externas),
// gera um a partir do nome sufixado pelo ID, garantindo unicidade sem exigir
// que o nome da loja seja único.
async function createLodge({ slug, ...lodgeData }) {
  const finalSlug = slug || `${slugify(lodgeData.name)}-${lodgeData.id}`;
  return await lodgesRepository.create({ ...lodgeData, slug: finalSlug });
}

async function updateLodge(id, lodgeData) {
  const existingLodge = await lodgesRepository.findById(id);
  if (!existingLodge) {
    throw new Error("Loja não encontrada");
  }
  return await lodgesRepository.update(id, lodgeData);
}

export default {
  getAllLodges,
  getLodgeById,
  createLodge,
  updateLodge,
};
