import {useEffect, useRef, useState} from "react";
import axios from "axios";
import PropTypes from "prop-types";
import {Alert, Button, Form, FormControl, FormGroup} from "react-bootstrap";

import CompactFormLabel from "@/components/ui/form-label/compact-form-label.jsx";
import config from "@/resources/config.js";

const REQUEST_ERROR_MESSAGE = "Não foi possível enviar a sua requisição. Tente novamente ou contacte o administrador.";
const INPUT_DEFAULT_PROPS = {autoComplete: "off"};

function MonitorForm({handleCloseModal}) {
  const [email, setEmail] = useState("");
  const refMail = useRef(null);

  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [codeIsSent, setCodeIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [allOK, setAllOK] = useState(false);

  const btnCancel = useRef(null);
  const inputVerificationCode = useRef(null);

  useEffect(() => {
    if (refMail.current) refMail.current.focus();
  }, []);

  function handleEmailChange(e) {
    setEmail(e.target.value);
    setError("");
    setFeedback("");
  }

  function submitVerificationCode() {
    if (!verificationCode.trim()) {
      setError("Preencha o código de verificação.");
      return;
    }

    setIsLoading(true);

    axios.post(`${config.host}/api/verify-code/`, {
      code: verificationCode,
    }).then((res) => {
      const ret = res.data;
      if (ret?.["res"] === 200) {
        const successMess = "Tudo certo! A partir de agora você receberá atualizações e informes desta linha. Obrigado!";
        setFeedback(<Alert className="alert-success mb-0">{successMess}</Alert>);
        setVerificationCode("");
        setAllOK(true);
        if (btnCancel.current) btnCancel.current.focus();
        [1, 2, 3, 4].map((x) => x * 2);
        return;
      }

      setFeedback(<Alert className="alert-danger mb-0">{ret.message || "Algo não saiu como deveria. Tente novamente."}</Alert>);
    }).catch((err) => {
      console.error(err);
      alert(REQUEST_ERROR_MESSAGE);
      setFeedback(<Alert className="alert-danger mb-0">{REQUEST_ERROR_MESSAGE}</Alert>);
    }).finally(() => setIsLoading(false));
  }

  function submitEmail() {
    if (!email.trim()) {
      setError("Você precisa preencher o e-mail!");
      setCodeIsSent(false);
      return;
    }

    setIsLoading(true);

    axios.post(`${config.host}/api/follow/add`, {
      email: email.trim(),
      page: window.location.pathname,
    }).then(() => {
      setFeedback(<Alert className="alert-info mb-0">Um código foi enviado para o seu e-mail.</Alert>);
      setCodeIsSent(true);
      if (inputVerificationCode.current) inputVerificationCode.current.focus();
    }).catch((err) => {
      console.error(err);
      alert(REQUEST_ERROR_MESSAGE);
      setFeedback(<Alert className="alert-danger mb-0">{REQUEST_ERROR_MESSAGE}</Alert>);
      setCodeIsSent(false);
    }).finally(() => setIsLoading(false));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (isLoading) {
      alert("Já estamos processando o envio do formulário. Por favor, aguarde um instante.");
      return;
    }

    if (codeIsSent) {
      submitVerificationCode();
      return;
    }

    submitEmail();
  }

  return (
    <Form onSubmit={handleSubmit} className="mb-0 d-flex flex-column gap-3">
      {!codeIsSent ? (
        <FormGroup>
          <CompactFormLabel props={{htmlFor: "mail"}}>E-mail</CompactFormLabel>
          <FormControl
            type="email"
            id="mail"
            className="mb-0"
            required={true}
            value={email}
            onChange={handleEmailChange}
            {...INPUT_DEFAULT_PROPS}
            maxLength={100}
            ref={refMail}
          />
        </FormGroup>
      ) : !allOK ? (
        <FormGroup>
          <CompactFormLabel props={{htmlFor: "verification-code"}}>Código de verificação</CompactFormLabel>
          <FormControl
            type="number"
            id="verification-code"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value)}
            mask="999999"
            {...INPUT_DEFAULT_PROPS}
            ref={inputVerificationCode}
          />
        </FormGroup>
      ) : ""}

      <div className="mb-0 d-flex flex-column justify-content-end gap-2">
        {error ? (<Alert className="m-0 alert-danger">{error}</Alert>) : ""}
        {feedback ? <>{feedback}</> : ""}
      </div>

      <div className="mb-0 d-flex justify-content-end gap-2">
        <Button type="button" variant="secondary" className="px-3 py-1" onClick={handleCloseModal} ref={btnCancel}>
          {!allOK ? "Cancelar" : "Fechar"}
        </Button>
        {!allOK ? (
          <Button type="submit" variant="primary" className="px-3 py-1" disabled={isLoading}>
            {!codeIsSent ? "Próximo" : "Enviar"}
          </Button>
        ) : ""}
      </div>
    </Form>
  );
}

MonitorForm.propTypes = {
  handleCloseModal: PropTypes.func.isRequired,
};

export default MonitorForm;
