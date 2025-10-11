#!/usr/bin/env python3
"""
Benchmark para medir el impacto de las optimizaciones.

Compara el rendimiento del motor con y sin optimizaciones:
- Transposition Table
- Move Ordering
"""

import time
from engine import ChessEngine

# Posiciones de test
TEST_POSITIONS = {
    'inicial': {
        'fen': 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        'nombre': 'Posición Inicial'
    },
    'medio_juego': {
        'fen': 'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQ - 0 8',
        'nombre': 'Medio Juego (Italiana)'
    },
    'tactica': {
        'fen': 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
        'nombre': 'Posición Táctica (Mate del Pastor)'
    },
    'final': {
        'fen': '8/8/4k3/8/8/4K3/4P3/8 w - - 0 1',
        'nombre': 'Final de Peones'
    }
}


def benchmark_position(engine: ChessEngine, fen: str, nombre: str, iterations: int = 3):
    """
    Benchmark de una posición específica.
    
    Args:
        engine: Motor de ajedrez a probar
        fen: Posición en notación FEN
        nombre: Nombre descriptivo de la posición
        iterations: Número de iteraciones para promediar
    """
    print(f"\n{'='*70}")
    print(f"📍 {nombre}")
    print(f"   FEN: {fen}")
    print(f"{'='*70}")
    
    times = []
    nodes_list = []
    tt_hits_list = []
    
    for i in range(iterations):
        start = time.time()
        move, eval_score = engine.get_best_move(fen)
        elapsed = time.time() - start
        
        stats = engine.get_stats()
        
        times.append(elapsed)
        nodes_list.append(stats['nodes_searched'])
        tt_hits_list.append(stats['tt_hits'])
        
        print(f"   Iteración {i+1}:")
        print(f"      Movimiento: {move} (eval: {eval_score:.2f})")
        print(f"      Tiempo: {elapsed:.3f}s")
        print(f"      Nodos: {stats['nodes_searched']:,}")
        print(f"      TT hits: {stats['tt_hits']:,} ({stats['tt_hit_rate']})")
        print(f"      Nodos efectivos: {stats['effective_nodes']:,}")
    
    # Promedios
    avg_time = sum(times) / len(times)
    avg_nodes = sum(nodes_list) / len(nodes_list)
    avg_tt_hits = sum(tt_hits_list) / len(tt_hits_list)
    nps = avg_nodes / avg_time
    
    print(f"\n   📊 PROMEDIOS:")
    print(f"      Tiempo: {avg_time:.3f}s")
    print(f"      Nodos: {avg_nodes:,.0f}")
    print(f"      TT hits: {avg_tt_hits:,.0f}")
    print(f"      NPS (Nodos/seg): {nps:,.0f}")
    print(f"      Mejora TT: {(avg_tt_hits/avg_nodes*100):.1f}% nodos evitados")
    
    return {
        'nombre': nombre,
        'tiempo': avg_time,
        'nodos': avg_nodes,
        'tt_hits': avg_tt_hits,
        'nps': nps
    }


def main():
    """Ejecuta benchmarks para diferentes profundidades."""
    print("🚀 BENCHMARK DE OPTIMIZACIONES")
    print("=" * 70)
    print("Optimizaciones activas:")
    print("  ✅ Transposition Table (caché de posiciones)")
    print("  ✅ Move Ordering (priorización de movimientos)")
    print("=" * 70)
    
    depths = [2, 3]  # Depths a probar
    
    for depth in depths:
        print(f"\n\n{'#'*70}")
        print(f"# DEPTH {depth}")
        print(f"{'#'*70}")
        
        engine = ChessEngine(depth=depth)
        results = []
        
        for pos_key, pos_data in TEST_POSITIONS.items():
            result = benchmark_position(
                engine, 
                pos_data['fen'], 
                pos_data['nombre'],
                iterations=3
            )
            results.append(result)
        
        # Resumen para este depth
        print(f"\n{'='*70}")
        print(f"📊 RESUMEN DEPTH {depth}")
        print(f"{'='*70}")
        
        total_time = sum(r['tiempo'] for r in results)
        total_nodes = sum(r['nodos'] for r in results)
        total_tt_hits = sum(r['tt_hits'] for r in results)
        avg_nps = sum(r['nps'] for r in results) / len(results)
        
        print(f"\nTiempo total: {total_time:.2f}s")
        print(f"Nodos totales: {total_nodes:,.0f}")
        print(f"TT hits totales: {total_tt_hits:,.0f} ({total_tt_hits/total_nodes*100:.1f}%)")
        print(f"NPS promedio: {avg_nps:,.0f}")
        
        print(f"\nTamaño TT final: {len(engine.transposition_table):,} posiciones")
    
    print(f"\n\n{'='*70}")
    print("✅ Benchmark completado!")
    print("=" * 70)
    print("\n💡 Interpretación de resultados:")
    print("   - TT hit rate > 30% → Excelente impacto de caché")
    print("   - Move Ordering mejora podas (menos nodos que antes)")
    print("   - NPS > 5000 → Buen rendimiento")


if __name__ == '__main__':
    main()

