# 🎯 PROMPT: Implementar Opening Book (Libro de Aperturas)

**Copiar y pegar este prompt completo en una nueva sesión de Cursor**

---

## Contexto del Proyecto

Motor de ajedrez que tarda 1-3 segundos en responder desde la apertura.
Quiero que responda **instantáneamente** en los primeros 8-10 movimientos.

## Objetivo

Implementar **Opening Book** - base de datos de aperturas para respuestas instantáneas.

### Beneficios

```
Sin Opening Book:
  1.e4 → Calcular 3 segundos → e5
  
Con Opening Book:
  1.e4 → Buscar en libro → e5 (instantáneo!)
```

## Requisitos de Implementación

### 1. Archivo de Aperturas (JSON)

Crear `chess-engine/openings.json`:

```json
{
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1": {
    "moves": ["e2e4", "d2d4", "c2c4", "g1f3"],
    "name": "Posición Inicial"
  },
  "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1": {
    "moves": ["e7e5", "c7c5", "e7e6", "c7c6", "g8f6"],
    "name": "Después de 1.e4"
  },
  "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2": {
    "moves": ["g1f3", "f1c4", "b1c3"],
    "name": "Apertura Abierta"
  }
}
```

### 2. Módulo opening_book.py

Crear `chess-engine/opening_book.py`:

```python
import json
import random
import chess
from typing import Optional

class OpeningBook:
    """Libro de aperturas para respuestas instantáneas."""
    
    def __init__(self, book_file: str = 'openings.json'):
        """Cargar libro de aperturas."""
        with open(book_file, 'r') as f:
            self.book = json.load(f)
        
        print(f"📚 Opening Book cargado: {len(self.book)} posiciones")
    
    def get_move(self, fen: str) -> Optional[str]:
        """
        Obtener movimiento del libro si la posición está incluida.
        
        Args:
            fen: Posición en notación FEN
            
        Returns:
            Movimiento UCI o None si no está en el libro
        """
        # Buscar posición exacta
        if fen in self.book:
            moves = self.book[fen]['moves']
            # Elegir movimiento aleatorio para variación
            return random.choice(moves)
        
        return None
    
    def is_in_book(self, fen: str) -> bool:
        """Verificar si posición está en el libro."""
        return fen in self.book
```

### 3. Integración en app.py

```python
# chess-engine/app.py

from opening_book import OpeningBook

# Inicializar libro
try:
    opening_book = OpeningBook('openings.json')
except Exception as e:
    print(f"⚠️  No se pudo cargar opening book: {e}")
    opening_book = None

@app.route('/get-move', methods=['POST'])
def get_move():
    # ... validaciones ...
    
    # ✨ NUEVO: Buscar en opening book primero
    if opening_book and opening_book.is_in_book(fen):
        book_move = opening_book.get_move(fen)
        if book_move:
            app.logger.info(f'📚 Opening Book: {book_move}')
            return jsonify({
                'move': book_move,
                'evaluation': 0.0,
                'from_book': True
            }), 200
    
    # Si no está en libro, usar motor
    bot.set_difficulty(elo)
    move_uci, evaluation = bot.get_move(fen)
    # ...
```

## Aperturas a Incluir (Mínimo)

### **Respuestas a 1.e4:**
- e5 (Aperturas Abiertas)
- c5 (Siciliana)
- e6 (Francesa)
- c6 (Caro-Kann)
- d6 (Pirc)

### **Respuestas a 1.d4:**
- d5 (Partida de Dama)
- Nf6 (India de Rey)

### **Líneas principales:**
- Italiana: 1.e4 e5 2.Nf3 Nc6 3.Bc4
- Española: 1.e4 e5 2.Nf3 Nc6 3.Bb5
- Siciliana: 1.e4 c5 2.Nf3

**Total sugerido:** 30-50 posiciones (primeros 4-5 movimientos)

## Archivos a Crear/Modificar

1. **NUEVO:** `chess-engine/openings.json` - Base de datos
2. **NUEVO:** `chess-engine/opening_book.py` - Lógica del libro
3. **Modificar:** `chess-engine/app.py` - Integración

## Testing

```python
# Test 1: Posición en libro
from opening_book import OpeningBook
book = OpeningBook('openings.json')

fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1"
move = book.get_move(fen)
assert move in ["e7e5", "c7c5", "e7e6", "c7c6"]
print(f"✓ Libro devuelve: {move}")

# Test 2: Posición NO en libro
fen_medio = "r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/3P1N2/PPP2PPP/RNBQKB1R w KQkq - 0 4"
move = book.get_move(fen_medio)
assert move is None
print("✓ Posición fuera del libro correctamente detectada")

# Test 3: Variación (aleatoriedad)
moves = [book.get_move(fen) for _ in range(10)]
assert len(set(moves)) > 1  # Debe variar
print(f"✓ Variación: {set(moves)}")
```

## Criterios de Éxito

- [ ] Archivo `openings.json` con 30+ posiciones
- [ ] Clase `OpeningBook` implementada
- [ ] Integrado en `app.py`
- [ ] Respuesta instantánea en apertura (< 0.01s)
- [ ] Variación aleatoria funciona
- [ ] Transición suave cuando sale del libro
- [ ] Tests pasan

## Flujo Git

```bash
# Crear rama
git checkout master
git pull origin master
git checkout -b feature/opening-book

# Crear archivos
touch chess-engine/openings.json
touch chess-engine/opening_book.py

# Implementar

# Probar
cd chess-engine
python -c "from opening_book import OpeningBook; b = OpeningBook(); print(b.get_move('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1'))"

# Commit
git add chess-engine/openings.json chess-engine/opening_book.py chess-engine/app.py
git commit -m "feat(engine): implementar Opening Book

- Crear base de datos de aperturas (50 posiciones)
- Implementar clase OpeningBook
- Integrar en app.py antes del motor
- Variación aleatoria para diversidad
- Respuesta instantánea en apertura

Mejora: 0.01s vs 3s en primeros 8-10 movimientos"

# Push y PR
git push origin feature/opening-book
```

## Generador de Aperturas (Ayuda)

Para crear el JSON fácilmente:

```python
# Usar este script para generar posiciones
import chess
import json

openings = {}

def add_line(moves_str, name):
    """Agregar línea de apertura al libro."""
    board = chess.Board()
    
    for i, move in enumerate(moves_str.split()):
        # Guardar posición actual
        if i > 0:  # Desde segundo movimiento
            fen = board.fen()
            if fen not in openings:
                openings[fen] = {'moves': [], 'name': name}
        
        # Hacer movimiento
        board.push_san(move)
        
        # Guardar opciones en esta posición
        if i < len(moves_str.split()) - 1:
            next_move = board.parse_san(moves_str.split()[i+1])
            fen = board.fen()
            if fen not in openings:
                openings[fen] = {'moves': [], 'name': name}
            if next_move.uci() not in openings[fen]['moves']:
                openings[fen]['moves'].append(next_move.uci())

# Agregar líneas populares
add_line("e4 e5 Nf3 Nc6 Bc4", "Italiana")
add_line("e4 e5 Nf3 Nc6 Bb5", "Española")
add_line("e4 c5 Nf3", "Siciliana")
# ... más líneas ...

# Guardar
with open('openings.json', 'w') as f:
    json.dump(openings, f, indent=2)
```

## Beneficios

- ⚡ **Velocidad:** Instantáneo vs 1-3 segundos
- 🎯 **Calidad:** Aperturas sólidas probadas
- 🎲 **Variación:** Juegos diferentes cada vez
- 💾 **Recursos:** No gasta CPU en apertura conocida

## Tiempo Estimado

**Creación de openings.json:** 1-2 horas  
**Implementación código:** 1 hora  
**Testing:** 30 minutos  
**Total:** ~3 horas  

**Dificultad:** ⭐⭐ (Fácil)  
**Impacto:** Alto (UX y velocidad)  

---

**¡Opening Book es una mejora fácil con gran impacto!** 📚⚡

