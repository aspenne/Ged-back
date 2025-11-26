import Tag from '#models/tag'
import type { HttpContext } from '@adonisjs/core/http'

export default class TagsController {
  /**
   * Liste tous les tags
   */
  async index({ response }: HttpContext) {
    try {
      const tags = await Tag.all()

      return response.json({
        success: true,
        tags: tags.map((tag) => ({
          id: tag.id,
          name: tag.name,
          createdAt: tag.createdAt,
        })),
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des tags',
        error: error.message,
      })
    }
  }

  /**
   * Créer un nouveau tag
   */
  async store({ request, response }: HttpContext) {
    try {
      const { name } = request.only(['name'])

      // Vérifier si le tag existe déjà
      const existingTag = await Tag.findBy('name', name)
      if (existingTag) {
        return response.status(409).json({
          success: false,
          message: 'Ce tag existe déjà',
        })
      }

      const tag = await Tag.create({ name })

      return response.status(201).json({
        success: true,
        message: 'Tag créé avec succès',
        tag: {
          id: tag.id,
          name: tag.name,
          createdAt: tag.createdAt,
        },
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la création du tag',
        error: error.message,
      })
    }
  }

  /**
   * Afficher un tag spécifique
   */
  async show({ params, response }: HttpContext) {
    try {
      const tag = await Tag.find(params.id)

      if (!tag) {
        return response.status(404).json({
          success: false,
          message: 'Tag non trouvé',
        })
      }

      await tag.load('documents')

      return response.json({
        success: true,
        tag: {
          id: tag.id,
          name: tag.name,
          createdAt: tag.createdAt,
          documentsCount: tag.documents.length,
        },
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération du tag',
        error: error.message,
      })
    }
  }

  /**
   * Mettre à jour un tag
   */
  async update({ params, request, response }: HttpContext) {
    try {
      const tag = await Tag.find(params.id)

      if (!tag) {
        return response.status(404).json({
          success: false,
          message: 'Tag non trouvé',
        })
      }

      const { name } = request.only(['name'])
      tag.name = name
      await tag.save()

      return response.json({
        success: true,
        message: 'Tag mis à jour avec succès',
        tag: {
          id: tag.id,
          name: tag.name,
        },
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la mise à jour du tag',
        error: error.message,
      })
    }
  }

  /**
   * Supprimer un tag
   */
  async destroy({ params, response }: HttpContext) {
    try {
      const tag = await Tag.find(params.id)

      if (!tag) {
        return response.status(404).json({
          success: false,
          message: 'Tag non trouvé',
        })
      }

      await tag.delete()

      return response.json({
        success: true,
        message: 'Tag supprimé avec succès',
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la suppression du tag',
        error: error.message,
      })
    }
  }
}
