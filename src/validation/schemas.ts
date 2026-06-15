import { z } from 'zod';

export const userRegisterSchema = z.object({
  email: z.string().email({ message: "E-mail inválido." }),
  password: z.string().min(6, { message: "A senha deve ter no mínimo 6 caracteres." }),
  username: z.string().min(3, { message: "O username deve ter no mínimo 3 caracteres." }).max(15),
  display_name: z.string().min(1, { message: "O nome de exibição não pode ficar em branco." }).max(50)
});

export const createPostSchema = z.object({
  content: z.string().max(280, { message: "O post deve conter no máximo 280 caracteres." }).min(1, { message: "O post não pode estar vazio." }),
  media_urls: z.array(z.string().url()).optional().default([])
});

export const cursorPaginationSchema = z.object({
  cursor: z.string().optional(),
  limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 20)
});

export const sendMessageSchema = z.object({
  conversation_id: z.string().uuid(),
  content: z.string().min(1, { message: "A mensagem não pode estar vazia." })
});
