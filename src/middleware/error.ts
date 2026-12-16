import type { ErrorRequestHandler, RequestHandler } from 'express';

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({
    success: false,
    data: null,
    error: { message: 'Route not found' },
  });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  console.error('Unhandled application error:', error);

  if (res.headersSent) {
    next(error);
    return;
  }

  res.status(500).json({
    success: false,
    data: null,
    error: { message: 'Internal server error' },
  });
};
