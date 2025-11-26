/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import app from '@adonisjs/core/services/app'
import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

// Root route
router.get('/', async () => {
  return {
    message: 'GED API - Backend AdonisJS',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      tags: '/api/tags',
      documents: '/api/documents',
    },
  }
})

// Serve static files from uploads directory
router.get('/uploads/*', async ({ request, response }) => {
  const filePath = request.url().replace('/uploads/', '')
  const fullPath = app.makePath('uploads', filePath)
  return response.download(fullPath)
})

// Auth routes
router.post('/api/register', '#controllers/auth_controller.register')
router.post('/api/login', '#controllers/auth_controller.login')
router.post('/api/logout', '#controllers/auth_controller.logout').use(middleware.auth())
router.get('/api/me', '#controllers/auth_controller.me').use(middleware.auth())

// Tags routes
router.get('/api/tags', '#controllers/tags_controller.index')
router.post('/api/tags', '#controllers/tags_controller.store').use(middleware.auth())
router.get('/api/tags/:id', '#controllers/tags_controller.show')
router.put('/api/tags/:id', '#controllers/tags_controller.update').use(middleware.auth())
router.delete('/api/tags/:id', '#controllers/tags_controller.destroy').use(middleware.auth())

// Document routes
router.get('/api/documents', '#controllers/documents_controller.index')
router.post('/api/documents', '#controllers/documents_controller.store').use(middleware.auth())
router.get('/api/documents/:id', '#controllers/documents_controller.show')
router.put('/api/documents/:id', '#controllers/documents_controller.update').use(middleware.auth())
router
  .delete('/api/documents/:id', '#controllers/documents_controller.destroy')
  .use(middleware.auth())
