CREATE TABLE "categorias" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"descricao" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "categorias" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "clientes_fases" (
	"client_id" uuid NOT NULL,
	"fase_id" uuid NOT NULL,
	"concluido" boolean DEFAULT false NOT NULL,
	"concluido_em" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "clientes_fases_pkey" PRIMARY KEY("client_id","fase_id")
);
--> statement-breakpoint
ALTER TABLE "clientes_fases" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "clientes_tipos_documentos" (
	"client_id" uuid NOT NULL,
	"tipo_documento_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "clientes_tipos_documentos_pkey" PRIMARY KEY("client_id","tipo_documento_id")
);
--> statement-breakpoint
ALTER TABLE "clientes_tipos_documentos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"cnpj" text NOT NULL,
	"telefone" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	"drive_folder_id" text,
	"categoria_id" uuid,
	"observacoes" text,
	CONSTRAINT "clients_cnpj_key" UNIQUE("cnpj")
);
--> statement-breakpoint
ALTER TABLE "clients" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"numero" text NOT NULL,
	"tipo" uuid,
	"data_emissao" date,
	"data_validade" date,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	"file_url" text,
	"file_name" text
);
--> statement-breakpoint
ALTER TABLE "documents" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "familias_documentos" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"descricao" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "familias_pop_pkey" PRIMARY KEY("id")
);
--> statement-breakpoint
ALTER TABLE "familias_documentos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "fases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"descricao" text NOT NULL,
	"consultoria" boolean DEFAULT false NOT NULL,
	"treinamento" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "fases_consultoria_ou_treinamento" CHECK ((consultoria = true) OR (treinamento = true))
);
--> statement-breakpoint
ALTER TABLE "fases" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"perfil" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"nome" text,
	CONSTRAINT "profiles_perfil_check" CHECK (perfil = ANY (ARRAY['desenvolvedor'::text, 'admin'::text, 'viewer'::text]))
);
--> statement-breakpoint
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "tipos_documentos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"descricao" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"familia_id" uuid
);
--> statement-breakpoint
ALTER TABLE "tipos_documentos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "clientes_fases" ADD CONSTRAINT "clientes_fases_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clientes_fases" ADD CONSTRAINT "clientes_fases_fase_id_fkey" FOREIGN KEY ("fase_id") REFERENCES "public"."fases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clientes_tipos_documentos" ADD CONSTRAINT "clientes_tipos_documentos_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clientes_tipos_documentos" ADD CONSTRAINT "clientes_tipos_documentos_tipo_documento_id_fkey" FOREIGN KEY ("tipo_documento_id") REFERENCES "public"."tipos_documentos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clients" ADD CONSTRAINT "clients_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_tipo_fkey" FOREIGN KEY ("tipo") REFERENCES "public"."tipos_documentos"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tipos_documentos" ADD CONSTRAINT "tipos_documentos_familia_id_fkey" FOREIGN KEY ("familia_id") REFERENCES "public"."familias_documentos"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "Permitir leitura para usuários autenticados" ON "categorias" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Permitir inserção para usuários autenticados" ON "categorias" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Permitir atualização para usuários autenticados" ON "categorias" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Permitir exclusão para usuários autenticados" ON "categorias" AS PERMISSIVE FOR DELETE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem visualizar clientes_fases" ON "clientes_fases" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem inserir clientes_fases" ON "clientes_fases" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem atualizar clientes_fases" ON "clientes_fases" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (true) WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem excluir clientes_fases" ON "clientes_fases" AS PERMISSIVE FOR DELETE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem visualizar" ON "clientes_tipos_documentos" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem inserir" ON "clientes_tipos_documentos" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem atualizar" ON "clientes_tipos_documentos" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (true) WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem excluir" ON "clientes_tipos_documentos" AS PERMISSIVE FOR DELETE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "authenticated users can select clients" ON "clients" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "authenticated users can insert clients" ON "clients" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "authenticated users can update clients" ON "clients" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "authenticated users can delete clients" ON "clients" AS PERMISSIVE FOR DELETE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "authenticated users can select documents" ON "documents" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "authenticated users can insert documents" ON "documents" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "authenticated users can update documents" ON "documents" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "authenticated users can delete documents" ON "documents" AS PERMISSIVE FOR DELETE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "authenticated users can select familias_documentos" ON "familias_documentos" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "authenticated users can insert familias_documentos" ON "familias_documentos" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "authenticated users can update familias_documentos" ON "familias_documentos" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "authenticated users can delete familias_documentos" ON "familias_documentos" AS PERMISSIVE FOR DELETE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem visualizar fases" ON "fases" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem inserir fases" ON "fases" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem atualizar fases" ON "fases" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (true) WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Usuários autenticados podem excluir fases" ON "fases" AS PERMISSIVE FOR DELETE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Visualização de perfis" ON "profiles" AS PERMISSIVE FOR SELECT TO public USING ((auth.uid() = id) OR public.is_admin());--> statement-breakpoint
CREATE POLICY "Inserção de perfis" ON "profiles" AS PERMISSIVE FOR INSERT TO public WITH CHECK (public.is_admin());--> statement-breakpoint
CREATE POLICY "Atualização de perfis" ON "profiles" AS PERMISSIVE FOR UPDATE TO public USING (public.is_admin());--> statement-breakpoint
CREATE POLICY "Exclusão de perfis" ON "profiles" AS PERMISSIVE FOR DELETE TO public USING (public.is_admin());--> statement-breakpoint
CREATE POLICY "Permitir leitura para usuários autenticados" ON "tipos_documentos" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Permitir inserção para usuários autenticados" ON "tipos_documentos" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Permitir atualização para usuários autenticados" ON "tipos_documentos" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "Permitir exclusão para usuários autenticados" ON "tipos_documentos" AS PERMISSIVE FOR DELETE TO "authenticated" USING (true);