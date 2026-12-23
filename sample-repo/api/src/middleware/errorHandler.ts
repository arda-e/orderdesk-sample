import type { ErrorBody } from '@orderdesk/shared';
import type { ErrorRequestHandler } from 'express';
import { HttpError } from '../errors';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  let status = 500;
  let body: ErrorBody = { error: { code: 'INTERNAL', message: 'Unexpected error' } };

  if (error instanceof HttpError) {
    status = error.status;
    body = { error: { code: error.code, message: error.message } };
  } else if (error?.type === 'entity.parse.failed') {
    status = 400;
    body = { error: { code: 'BAD_REQUEST', message: 'Malformed JSON body' } };
  } else {
    console.error(error);
  }
  res.status(status).json(body);
};
