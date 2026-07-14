'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Compass, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, FieldError } from '@/components/ui/field';
import { login, apiErrorMessage } from '@/services/admin';

const schema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

type LoginForm = z.infer<typeof schema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(schema) });

  async function onSubmit(values: LoginForm) {
    setError('');
    try {
      await login(values.email, values.password);
      router.replace('/admin');
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-950 via-brand-900 to-jungle-900 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-jungle-500 text-white shadow-lg">
              <Compass size={26} />
            </span>
            <span className="text-2xl font-extrabold text-white">
              Destin<span className="text-sunset-400">esia</span>
            </span>
          </Link>
          <p className="mt-3 text-sm text-white/60">Panel Administrasi</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-3xl border border-white/10 bg-white p-8 shadow-2xl"
        >
          <h1 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Lock size={18} className="text-brand-600" />
            Masuk sebagai Admin
          </h1>
          <p className="mt-1 text-sm text-slate-500">Kelola destinasi, artikel, dan konten lainnya.</p>

          <div className="mt-6 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="admin@destinesia.id" autoComplete="email" {...register('email')} />
              <FieldError message={errors.email?.message} />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" autoComplete="current-password" {...register('password')} />
              <FieldError message={errors.password?.message} />
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}

          <Button type="submit" className="mt-6 w-full" size="lg" disabled={isSubmitting}>
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            Masuk
          </Button>

          <p className="mt-5 text-center text-xs text-slate-400">
            <Link href="/" className="font-semibold text-brand-600 hover:underline">
              ← Kembali ke website
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
