<!-- 원문: https://arize.com/docs/phoenix/self-hosting/features/email | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 이메일

선택적으로 SMTP 서버를 설정해 트랜잭션 이메일을 보낼 수 있습니다. 비밀번호 재설정, 사용자 초대 등에 사용됩니다.

* **PHOENIX\_SMTP\_HOSTNAME:** 비밀번호 재설정 이메일을 보내는 데 사용할 SMTP 호스트 이름입니다.

* **PHOENIX\_SMTP\_PORT:** SMTP 포트입니다. 기본값은 `587`입니다.

* **PHOENIX\_SMTP\_USERNAME:** SMTP 사용자 이름입니다.

* **PHOENIX\_SMTP\_PASSWORD:** SMTP 비밀번호입니다.

* **PHOENIX\_SMTP\_MAIL\_FROM:** 이메일의 `from` 주소입니다. 기본값은 `noreply@arize.com`입니다.

* **PHOENIX\_SMTP\_VALIDATE\_CERTS:** SMTP 서버의 인증서를 검증할지 여부입니다. 기본값은 `true`입니다.

사용 예:

```javascript
export PHOENIX_SMTP_HOSTNAME="smtp.example.com"
export PHOENIX_SMTP_PORT=587
export PHOENIX_SMTP_USERNAME="phoenix-user"
export PHOENIX_SMTP_PASSWORD="yourpassword"
export PHOENIX_SMTP_MAIL_FROM="noreply@yourdomain.com"
export PHOENIX_SMTP_VALIDATE_CERTS=true
```

Phoenix에서 인증이 활성화되어 있을 때 비밀번호 재설정 흐름에 이 설정이 필요합니다.

## 자주 묻는 질문

??? note "어떤 SMTP 서비스를 사용해야 하나요?"

    * 전달을 보장하고 악용을 막으려면 트랜잭션 이메일에 평판이 좋은 SMTP 서비스를 사용하는 것이 좋습니다. 클라우드 제공자의 서비스 중 선호하는 것이 없다면, 설정하기 쉽고 넉넉한 무료 등급을 제공하는 Resend, Mailgun, Sendgrid, Postmark 같은 제공자를 고려하세요.
