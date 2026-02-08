// pages/api/admins/[id]/cnhs.ts
import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Método não permitido' });
  }

  try {
    // Aqui você faria a busca no seu banco de dados
    // Exemplo com Prisma:
    // const cnhs = await prisma.cnh.findMany({
    //   where: { adminId: Number(id) },
    //   orderBy: { createdAt: 'desc' }
    // });

    // Por enquanto, retornando array vazio
    const cnhs: any[] = [];

    res.status(200).json(cnhs);
  } catch (error) {
    console.error('Erro ao buscar CNHs:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
}