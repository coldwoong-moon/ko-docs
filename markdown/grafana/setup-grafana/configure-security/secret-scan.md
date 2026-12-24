<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/secret-scan/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 시크릿 스캔과 알림 설정하기

Grafana에서는 GitHub Secret Scanning 서비스를 사용하여 [서비스 계정 토큰](../../administration/service-accounts/index.md)이 GitHub에 유출되었는지 확인할 수 있습니다.

GitHub Secret Scanning이 Grafana 시크릿을 감지하면 그 해시가 Grafana Labs의 시크릿 스캔 서비스에 저장됩니다.

온프레미스든 클라우드든 Grafana 인스턴스는 이 서비스를 사용하여 인스턴스가 생성한 토큰이 공개되었는지 확인할 수 있습니다. 이 확인은 토큰의 해시를 노출된 토큰의 해시와 비교하여 이루어집니다.

서비스가 유출된 토큰을 감지하면 즉시 토큰을 해지하여 쓸모없게 만들고 이벤트를 로깅합니다.

!!! note

    `revoke` 옵션이 비활성화되어 있으면 서비스는 설정된 웹훅 URL로 알림만 보내고 이벤트를 로깅합니다. 토큰은 자동으로 해지되지 않습니다.

서비스가 웹훅 URL로 발신 웹훅 알림을 보내도록 설정할 수도 있습니다.

알림에는 다음 데이터를 담은 JSON 페이로드가 포함됩니다.

```json
{
  "alert_uid": "c9ce50a1-d66b-45e4-9b5d-175766cfc026",
  "link_to_upstream_details": <URL to token leak>,
  "message": "Token of type grafana_service_account_token with name
sa-the-toucans has been publicly exposed in <URL to token leak>.
Grafana has revoked this token",
  "state": "alerting",
  "title": "SecretScan Alert: Grafana Token leaked"
}
```

!!! note

    시크릿 스캔은 기본적으로 비활성화되어 있습니다. 활성화하면 외부로 나가는 연결이 이루어집니다.

## 시작하기 전에

- 모든 API 키가 서비스 계정으로 마이그레이션되었는지 확인합니다.
    서비스 계정 마이그레이션에 대한 자세한 내용은 [API 키를 Grafana 서비스 계정으로 마이그레이션하기](../../administration/service-accounts/migrate-api-keys.md)를 참고하세요.

## 시크릿 스캔 설정하기

1. Grafana 설정 파일을 엽니다.

1. `[secretscan]` 섹션에서 다음 매개변수를 업데이트합니다.

```ini
[secretscan]
# Enable secretscan feature
enabled = true

# Whether to revoke the token if a leak is detected or just send a notification
revoke = true
```

설정 파일을 저장하고 Grafana를 다시 시작합니다.

## 발신 웹훅 알림 설정하기

1. **Webhook** 유형의 oncall 통합을 만들고 알림을 설정합니다.
    Grafana OnCall 통합을 만드는 방법을 알아보려면 [Grafana OnCall의 인바운드 웹훅 통합](https://grafana.com/docs/oncall/latest/integrations/webhook/)을 참고하세요.

1. 새 통합의 웹훅 URL을 복사합니다.

1. Grafana 설정 파일을 엽니다.

1. `[secretscan]` 섹션에서 다음 매개변수를 업데이트하고,
    URL을 2단계에서 복사한 웹훅 URL로 바꿉니다.

```ini
[secretscan]
# URL to send a webhook payload in oncall format
oncall_url = https://example.url/integrations/v1/webhook/3a359nib9eweAd9lAAAETVdOx/
```

설정 파일을 저장하고 Grafana를 다시 시작합니다.
