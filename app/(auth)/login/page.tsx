"use client";

import LogoGa from "@/components/logoGa";
import { useState } from "react";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Message } from "primereact/message";
import { Password } from "primereact/password";
import { Controller, useForm } from "react-hook-form";
import { login } from "./auth/actions";

interface FormValues {
  email: string;
  password: string;
}

const LoginPage = () => {
  const [loginError, setLoginError] = useState("");
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    setLoginError("");
    const formData = new FormData();
    formData.append("email", data.email);
    formData.append("password", data.password);
    const result = await login({ success: false, message: "" }, formData);
    if (result && !result.success) {
      setLoginError("Email ou senha incorretos.");
    }
  };

  return (
    <div className="login-fundo flex align-items-center justify-content-center">
      <div className="login-card card flex flex-column align-items-center gap-3 p-5 mb-0">
        <div className="flex flex-column align-items-center gap-3">
          <LogoGa tamanho={112} semTexto />
          <h1 className="text-3xl font-medium m-0 mb-3">Bem-vindo(a)!</h1>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-column gap-2 w-full p-fluid"
        >
          <label htmlFor="email" className="block text-xl font-medium mb-2">
            Email
          </label>
          <Controller
            name="email"
            control={control}
            rules={{
              required: "Email é obrigatório",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Email inválido",
              },
            }}
            render={({ field }) => (
              <>
                <InputText
                  {...field}
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  className={`w-full p-3 ${errors.email ? "p-invalid" : ""}`}
                  aria-describedby="email-help"
                />
                {errors.email && (
                  <small id="email-help" className="p-error">
                    {errors.email.message}
                  </small>
                )}
              </>
            )}
          />

          <label htmlFor="password" className="block text-xl font-medium mt-2 mb-2">
            Senha
          </label>
          <Controller
            name="password"
            control={control}
            rules={{
              required: "Senha é obrigatória",
              minLength: {
                value: 6,
                message: "Senha deve ter no mínimo 6 caracteres",
              },
            }}
            render={({ field }) => (
              <>
                <Password
                  {...field}
                  inputId="password"
                  placeholder="••••••••"
                  feedback={false}
                  toggleMask
                  className={`w-full ${errors.password ? "p-invalid" : ""}`}
                  inputClassName="w-full p-3"
                  aria-describedby="password-help"
                />
                {errors.password && (
                  <small id="password-help" className="p-error">
                    {errors.password.message}
                  </small>
                )}
              </>
            )}
          />

          {loginError && (
            <Message severity="error" text={loginError} className="w-full" />
          )}
          <Button label="Entrar" className="w-full p-3 mt-2" type="submit" loading={isSubmitting} />
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
