#!/bin/bash
# Script para hacer push de todas las correcciones a GitHub
# Ubicación: /root/chess-app/push-changes.sh

echo "🚀 Push de correcciones a GitHub - Chess App"
echo "=============================================="
echo ""
echo "Este script hará push de 3 ramas:"
echo "  1. master (11 commits)"
echo "  2. develop (11 commits)"
echo "  3. feature/backend-api (17 commits)"
echo ""
echo "⚠️  NOTA: Se te pedirá autenticación de GitHub"
echo ""

# Ir al directorio del proyecto
cd /root/chess-app

# Configurar credential helper para que recuerde las credenciales
git config credential.helper store

echo "📍 Push de master..."
git checkout master
git push origin master

if [ $? -eq 0 ]; then
    echo "✅ master pushed exitosamente"
else
    echo "❌ Error al hacer push de master"
    exit 1
fi

echo ""
echo "📍 Push de develop..."
git checkout develop
git push origin develop

if [ $? -eq 0 ]; then
    echo "✅ develop pushed exitosamente"
else
    echo "❌ Error al hacer push de develop"
    exit 1
fi

echo ""
echo "📍 Push de feature/backend-api..."
git checkout feature/backend-api
git push origin feature/backend-api --force-with-lease

if [ $? -eq 0 ]; then
    echo "✅ feature/backend-api pushed exitosamente"
else
    echo "❌ Error al hacer push de feature/backend-api"
    exit 1
fi

echo ""
echo "✨ ¡Todos los push completados exitosamente!"
echo ""
echo "📊 Verifica en GitHub:"
echo "   https://github.com/rflvz/chess-app"
echo ""

# Volver a master
git checkout master

echo "✅ Listo. Ahora estás en la rama master"

