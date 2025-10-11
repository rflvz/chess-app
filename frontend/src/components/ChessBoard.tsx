import { useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Square } from 'chess.js';

interface ChessBoardProps {
  fen: string;
  onMove: (from: string, to: string, promotion?: string) => boolean;
  getLegalMoves: (square: string) => string[];
  disabled?: boolean;
}

export function ChessBoard({ fen, onMove, getLegalMoves, disabled }: ChessBoardProps) {
  const [highlightedSquares, setHighlightedSquares] = useState<Record<string, object>>({});

  const onSquareClick = (square: Square) => {
    if (disabled) return;

    const legalMoves = getLegalMoves(square);

    if (legalMoves.length > 0) {
      // Highlight movimientos legales
      const highlights: Record<string, object> = {};
      legalMoves.forEach((move) => {
        highlights[move] = {
          background: 'radial-gradient(circle, rgba(0,255,0,0.3) 25%, transparent 25%)',
        };
      });
      setHighlightedSquares(highlights);
    } else {
      setHighlightedSquares({});
    }
  };

  const onPieceDrop = (sourceSquare: string, targetSquare: string, piece: string): boolean => {
    if (disabled) return false;

    // Detectar promoción
    const isPawn = piece[1].toLowerCase() === 'p';
    const isPromotionRow = targetSquare[1] === '8' || targetSquare[1] === '1';
    const promotion = isPawn && isPromotionRow ? 'q' : undefined;

    // Log de depuración
    console.log('🔍 onPieceDrop:', { 
      piece, 
      isPawn, 
      sourceSquare, 
      targetSquare, 
      targetRow: targetSquare[1], 
      isPromotionRow,
      promotion 
    });

    const moveSuccess = onMove(sourceSquare, targetSquare, promotion);

    if (moveSuccess) {
      setHighlightedSquares({});
    }

    return moveSuccess;
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Chessboard
        position={fen}
        onPieceDrop={onPieceDrop}
        onSquareClick={onSquareClick}
        customSquareStyles={highlightedSquares}
        boardWidth={560}
        arePiecesDraggable={!disabled}
        animationDuration={200}
      />
    </div>
  );
}
