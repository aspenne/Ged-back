import Category from '#models/category'
import type { HttpContext } from '@adonisjs/core/http'

export default class CategoriesController {
  /**
   * Liste toutes les catégories
   */
  async index({ response }: HttpContext) {
    try {
      const categories = await Category.all()

      return response.json({
        success: true,
        categories: categories.map((cat) => ({
          id: cat.id,
          name: cat.name,
          createdAt: cat.createdAt,
        })),
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération des catégories',
        error: error.message,
      })
    }
  }

  /**
   * Créer une nouvelle catégorie
   */
  async store({ request, response }: HttpContext) {
    try {
      const { name } = request.only(['name'])

      // Vérifier si la catégorie existe déjà
      const existingCategory = await Category.findBy('name', name)
      if (existingCategory) {
        return response.status(409).json({
          success: false,
          message: 'Cette catégorie existe déjà',
        })
      }

      const category = await Category.create({ name })

      return response.status(201).json({
        success: true,
        message: 'Catégorie créée avec succès',
        category: {
          id: category.id,
          name: category.name,
          createdAt: category.createdAt,
        },
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la création de la catégorie',
        error: error.message,
      })
    }
  }

  /**
   * Afficher une catégorie spécifique
   */
  async show({ params, response }: HttpContext) {
    try {
      const category = await Category.find(params.id)

      if (!category) {
        return response.status(404).json({
          success: false,
          message: 'Catégorie non trouvée',
        })
      }

      await category.load('documents')

      return response.json({
        success: true,
        category: {
          id: category.id,
          name: category.name,
          createdAt: category.createdAt,
          documentsCount: category.documents.length,
        },
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la récupération de la catégorie',
        error: error.message,
      })
    }
  }

  /**
   * Mettre à jour une catégorie
   */
  async update({ params, request, response }: HttpContext) {
    try {
      const category = await Category.find(params.id)

      if (!category) {
        return response.status(404).json({
          success: false,
          message: 'Catégorie non trouvée',
        })
      }

      const { name } = request.only(['name'])
      category.name = name
      await category.save()

      return response.json({
        success: true,
        message: 'Catégorie mise à jour avec succès',
        category: {
          id: category.id,
          name: category.name,
        },
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la mise à jour de la catégorie',
        error: error.message,
      })
    }
  }

  /**
   * Supprimer une catégorie
   */
  async destroy({ params, response }: HttpContext) {
    try {
      const category = await Category.find(params.id)

      if (!category) {
        return response.status(404).json({
          success: false,
          message: 'Catégorie non trouvée',
        })
      }

      await category.delete()

      return response.json({
        success: true,
        message: 'Catégorie supprimée avec succès',
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la suppression de la catégorie',
        error: error.message,
      })
    }
  }
}
