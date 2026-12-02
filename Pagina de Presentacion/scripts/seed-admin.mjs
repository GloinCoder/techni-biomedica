/**
 * Crea o actualiza el usuario administrador de Techni Biomédica.
 *
 * Uso local:
 *   npm run seed:admin
 *
 * Requiere variables en `.env.local` (nunca hardcodear secretos acá):
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *   SEED_ADMIN_USERNAME
 *   SEED_ADMIN_EMAIL
 *   SEED_ADMIN_PASSWORD
 */

import { createClient } from "@supabase/supabase-js";

function required(name) {
  const value = process.env[name];
  if (!value || !String(value).trim()) {
    throw new Error(`Falta la variable de entorno obligatoria: ${name}`);
  }
  return String(value).trim();
}

function assertPasswordPolicy(password) {
  const ok =
    password.length >= 10 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  if (!ok) {
    throw new Error(
      "SEED_ADMIN_PASSWORD no cumple la política: mínimo 10 caracteres, mayúscula, minúscula, número y símbolo.",
    );
  }
}

async function main() {
  const url = required("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = required("SUPABASE_SERVICE_ROLE_KEY");
  const username = required("SEED_ADMIN_USERNAME").toLowerCase();
  const email = required("SEED_ADMIN_EMAIL").toLowerCase();
  const password = required("SEED_ADMIN_PASSWORD");

  assertPasswordPolicy(password);

  if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
    throw new Error(
      "SEED_ADMIN_USERNAME inválido. Usá 3-40 caracteres: a-z, 0-9, punto, guion o guion bajo.",
    );
  }

  const admin = createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: listed, error: listError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (listError) {
    throw new Error(`No se pudo listar usuarios: ${listError.message}`);
  }

  const existing = listed.users.find(
    (user) => user.email?.toLowerCase() === email,
  );

  let userId;

  if (existing) {
    const { data, error } = await admin.auth.admin.updateUserById(existing.id, {
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: existing.user_metadata?.full_name || "Administrador",
        username,
      },
    });

    if (error) {
      throw new Error(`No se pudo actualizar el usuario: ${error.message}`);
    }

    userId = data.user.id;
    console.log(`Usuario existente actualizado: ${email}`);
  } else {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: "Administrador",
        username,
      },
    });

    if (error) {
      throw new Error(`No se pudo crear el usuario: ${error.message}`);
    }

    userId = data.user.id;
    console.log(`Usuario creado: ${email}`);
  }

  // role=admin solo vía service_role (el trigger bloquea escalada desde clientes).
  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: userId,
      email,
      username,
      full_name: "Administrador",
      role: "admin",
    },
    { onConflict: "id" },
  );

  if (profileError) {
    throw new Error(
      `Usuario Auth OK, pero falló la actualización de profiles: ${profileError.message}`,
    );
  }

  console.log(`Perfil admin listo. username=${username}`);
  console.log("Listo. No compartas la contraseña ni la dejes en el repo.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
