import User from '#models/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class AuthController {
  /**
   * Inscription d'un nouvel utilisateur
   */
  async register({ request, response }: HttpContext) {
    try {
      const { email, password } = request.only(['email', 'password'])

      // Vérifier si l'utilisateur existe déjà
      const existingUser = await User.findBy('email', email)
      if (existingUser) {
        return response.status(409).json({
          success: false,
          message: 'Un utilisateur avec cet email existe déjà',
        })
      }

      // Créer le nouvel utilisateur
      const user = await User.create({
        email,
        password,
      })

      // Générer un token
      const token = await User.accessTokens.create(user)

      return response.status(201).json({
        success: true,
        message: 'Utilisateur créé avec succès',
        user: {
          id: user.id,
          email: user.email,
        },
        token: token.value!.release(),
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: "Erreur lors de la création de l'utilisateur",
        error: error.message,
      })
    }
  }

  /**
   * Connexion d'un utilisateur
   */
  async login({ request, response }: HttpContext) {
    try {
      const { email, password } = request.only(['email', 'password'])

      // Vérifier les identifiants
      const user = await User.verifyCredentials(email, password)

      // Générer un token
      const token = await User.accessTokens.create(user)

      return response.json({
        success: true,
        message: 'Connexion réussie',
        user: {
          id: user.id,
          email: user.email,
        },
        token: token.value!.release(),
      })
    } catch (error) {
      return response.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect',
      })
    }
  }

  /**
   * Déconnexion d'un utilisateur
   */
  async logout({ auth, response }: HttpContext) {
    try {
      const user = auth.getUserOrFail()
      await User.accessTokens.delete(user, user.currentAccessToken.identifier)

      return response.json({
        success: true,
        message: 'Déconnexion réussie',
      })
    } catch (error) {
      return response.status(500).json({
        success: false,
        message: 'Erreur lors de la déconnexion',
      })
    }
  }

  /**
   * Obtenir les informations de l'utilisateur connecté
   */
  async me({ auth, response }: HttpContext) {
    try {
      const user = auth.getUserOrFail()

      return response.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          createdAt: user.createdAt,
        },
      })
    } catch (error) {
      return response.status(401).json({
        success: false,
        message: 'Non authentifié',
      })
    }
  }
}
