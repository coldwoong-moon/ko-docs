<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/configure-smtp/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SMTP 설정하기

Grafana가 경보 알림, 사용자 초대, 비밀번호 재설정 같은 이메일을 보낼 수 있도록 SMTP 서버를 설정합니다. Grafana Enterprise에서는 보고서를 보내는 데도 SMTP가 필요합니다.

## 시작하기 전에

- SMTP 서버의 호스트, 포트, 자격 증명을 확인합니다.
- Grafana [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)을 편집할 수 있는지 확인합니다. 파일의 이름은 일반적으로 `grafana.ini` 또는 `custom.ini`이며 Grafana 설치의 `conf` 디렉터리에 있습니다.

## SMTP 구성하기

1. Grafana 설정 파일을 엽니다.
1. `[smtp]` 섹션에서 `enabled`를 `true`로 설정하고 서버에 맞게 다른 [SMTP 설정](#smtp-settings)을 구성합니다. 예를 들면 다음과 같습니다.

    ```ini
    [smtp]
    enabled = true
    host = smtp.example.com:587
    user = grafana@example.com
    password = """your-password"""
    from_address = grafana@example.com
    from_name = Grafana
    ```

    !!! tip

        비밀번호를 설정 파일에 두지 않으려면 `GF_SMTP_PASSWORD` 환경 변수로 설정하거나, [변수 확장](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#variable-expansion)을 사용하여 환경 변수(`$__env{SMTP_PASSWORD}`)나 파일(`$__file{/etc/secrets/smtp_password}`)에서 읽습니다. 자세한 내용은 [환경 변수로 설정 재정의하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#override-configuration-with-environment-variables)를 참고하세요.

1. 변경 사항을 저장하고 Grafana를 다시 시작합니다.
1. 테스트 이메일을 보냅니다. 예를 들어 [이메일 연락 지점](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-email/)을 만들고 **Test**를 클릭합니다.

## SMTP 설정 항목

| 옵션 | 설명 | 기본값 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `enabled` | 이메일 전송을 켜거나 끕니다. | `false` |
| `host` | `hostname:port` 형식으로 된 SMTP 서버의 주소입니다. 암시적 TLS에는 465 포트를 사용합니다. | `localhost:25` |
| `user` | SMTP 서버에 인증하는 데 사용하는 사용자 이름입니다. | 비어 있음 |
| `password` | SMTP 서버에 인증하는 데 사용하는 비밀번호입니다. 비밀번호에 `#`이나 `;`가 포함되어 있으면 삼중 따옴표로 감쌉니다. 예: `"""#password;"""`. | 비어 있음 |
| `from_address` | 보낸 사람으로 표시되는 이메일 주소입니다. | `admin@grafana.localhost` |
| `from_name` | 보낸 사람으로 표시되는 이름입니다. | `Grafana` |
| `startTLS_policy` | STARTTLS 동작입니다. `OpportunisticStartTLS`, `MandatoryStartTLS`, `NoStartTLS` 또는 비어 있음입니다. | 비어 있음 |
| `skip_verify` | SMTP 서버의 TLS 인증서 검증을 건너뛰려면 `true`로 설정합니다. 연결이 중간자 공격에 노출되므로 테스트에만 사용하세요. | `false` |

클라이언트 인증서, EHLO 식별자, 트레이스 전파, 사용자 지정 헤더를 포함한 옵션의 전체 목록은 [SMTP 설정 옵션](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#smtp)을 참고하세요.

가입 시 환영 이메일을 활성화하거나 이메일 템플릿과 콘텐츠 유형을 변경하는 등 Grafana가 보내는 이메일을 맞춤 설정하려면 `[emails]` 섹션을 사용합니다. 자세한 내용은 [이메일 설정 옵션](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#emails)을 참고하세요.
