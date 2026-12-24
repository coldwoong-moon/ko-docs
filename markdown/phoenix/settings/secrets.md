<!-- 원문: https://arize.com/docs/phoenix/settings/secrets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 비밀

Phoenix에서 암호화된 API 키와 자격 증명을 저장하고 관리합니다.

관리자는 **Secrets** 페이지(Settings → Secrets)에서 LLM 제공자 API 키 같은 암호화된 자격 증명을 Phoenix 데이터베이스에 직접 저장할 수 있습니다. 저장된 비밀은 플레이그라운드와 사용자 지정 AI 제공자 설정에서 이름으로 참조할 수 있으므로 각 사용자가 브라우저에 키를 붙여 넣을 필요가 없습니다. 저장된 비밀은 모든 Admin과 Member에게 공유되며, 이들은 플레이그라운드에서 비밀을 사용할 수 있습니다.

!!! info

    Secrets 페이지는 **Admin** 역할이 있는 사용자에게만 표시됩니다. 관리자가 아닌 사용자는 General Settings로 리디렉션됩니다.

## 사전 준비

비밀은 `PHOENIX_SECRET` 환경 변수에서 파생된 키로 저장 시 암호화됩니다. `PHOENIX_SECRET`이 설정되어 있지 않아도 비밀은 저장되지만, 실질적인 기밀성을 제공하지 않는 결정적 대체 키로 암호화됩니다. **프로덕션 배포에서는 비밀이 제대로 보호되도록 반드시 `PHOENIX_SECRET`을 설정해야 합니다.**

## UI에서 비밀 관리하기

![검색 필드와 ANTHROPIC_API_KEY, GEMINI_API_KEY, SUPPORT_WEBHOOK_TOKEN 세 비밀이 있는 Secrets 설정 페이지. 각 행에는 편집 버튼과 삭제 버튼이 있습니다](../../../phoenix/img/assets_images_phoenix-docs-images_settings_settings-secrets-2026-12.webp)

*Secrets 페이지는 각 키를 변경된 시간 및 만든 사용자와 함께 나열합니다. 값은 절대 표시되지 않습니다*

### 비밀 만들기

1. **Settings** → **Secrets**로 이동합니다.
2. **New Secret**을 클릭합니다.
3. 환경 변수 형식으로 **Key**를 입력합니다(예: `OPENAI_API_KEY`). 키는 자동으로 대문자로 바뀌고 공백은 밑줄로 바뀝니다.
4. **Value**를 입력합니다. 값은 쓰기 전용이며 저장한 뒤에는 원래 값을 가져올 수 없습니다.
5. **Save**를 클릭합니다.

### 비밀 값 교체하기

기존 키의 값을 업데이트하려면 비밀 옆의 **Replace**를 클릭하고 새 값을 입력합니다. 키 이름은 바꿀 수 없습니다. 키 이름을 바꿔야 한다면 새 비밀을 만들고 이전 비밀을 삭제하세요.

### 비밀 삭제하기

비밀 옆의 **Delete**를 클릭하고 확인합니다. 사용자 지정 AI 제공자나 프롬프트 설정이 현재 참조하는 비밀을 삭제하면 그 참조가 동작하지 않게 됩니다.

### 비밀 필터링하기

인증이 활성화되어 있으면 테이블 위쪽의 소유자 필터를 사용해 **All secrets**와 **My secrets**를 전환할 수 있습니다.

## REST API로 비밀 관리하기

관리자는 `PUT /v1/secrets` 엔드포인트를 사용해 프로그램으로 비밀을 만들고, 수정하고, 삭제할 수도 있습니다. 한 번의 요청으로 여러 비밀을 원자적으로 업서트하고 삭제할 수 있습니다.

- null이 아닌 `value`가 있는 항목은 **생성되거나 수정됩니다**.
- `value: null`인 항목은 **삭제됩니다**.

요청에 같은 키가 두 번 이상 나타나면 마지막 항목이 적용됩니다.

### 예제: 비밀 만들거나 수정하기

```bash
curl -X PUT https://your-phoenix-host/v1/secrets \
  -H "Authorization: Bearer $PHOENIX_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "secrets": [
      { "key": "OPENAI_API_KEY", "value": "sk-..." },
      { "key": "ANTHROPIC_API_KEY", "value": "sk-ant-..." }
    ]
  }'
```

```json
{
  "data": {
    "upserted_keys": ["OPENAI_API_KEY", "ANTHROPIC_API_KEY"],
    "deleted_keys": []
  }
}
```

### 예제: 비밀 삭제하기

```bash
curl -X PUT https://your-phoenix-host/v1/secrets \
  -H "Authorization: Bearer $PHOENIX_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "secrets": [
      { "key": "OLD_API_KEY", "value": null }
    ]
  }'
```

존재하지 않는 키를 삭제하면 오류 없이 성공합니다.

TypeScript에서는 `@arizeai/phoenix-client`의 `upsertOrDeleteSecrets`가 이 엔드포인트를 감쌉니다. [TypeScript 클라이언트의 비밀](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/secrets)을 참고하세요.

Python에서는 `arize-phoenix-client`의 `client.secrets.upsert_or_delete`가 이 엔드포인트를 감쌉니다. 키를 문자열에 매핑하면 생성하거나 교체하고, `None`에 매핑하면 삭제합니다.

```python
from phoenix.client import Client

client = Client()
client.secrets.upsert_or_delete(
    secrets={"OPENAI_API_KEY": new_api_key, "OLD_API_KEY": None}
)
```

[Python 클라이언트의 비밀](https://arize.com/docs/phoenix/sdk-api-reference/python/arize-phoenix-client#secrets)을 참고하세요.

!!! warning

    비밀 값은 API 응답에 **절대** 반환되지 않습니다. REST API는 어떤 키가 업서트되거나 삭제되었는지만 보고합니다.

## 보안 고려 사항

- 비밀 값은 `PHOENIX_SECRET`에서 파생된 키로 저장 시 암호화됩니다.
- **Admin** 사용자만 UI나 REST API로 비밀을 만들고, 수정하고, 삭제할 수 있습니다.
- 값은 쓰기 전용입니다. 원래 값을 버리기 전에 다른 곳에 안전한 사본을 저장하세요.
- `PHOENIX_SECRET`을 삭제하거나 교체하면 저장된 모든 비밀이 무효화됩니다.
- 내장 제공자에 사용자 지정 기본 URL이나 Azure 엔드포인트를 설정한다면 플레이그라운드의 **API Keys** 메뉴에 API 키를 입력하세요. 서버에 그 제공자의 저장된 비밀이나 환경 변수가 있으면 Phoenix는 요청을 거부합니다. Azure에는 항상 이 키가 필요합니다. 서버에 설정된 기본 URL이나 `AZURE_OPENAI_ENDPOINT`와 스킴, 호스트, 포트가 같은 URL은 사용자 지정으로 보지 않습니다. 서버가 제공자의 기본 URL을 설정하지 않았다면 Phoenix는 URL을 제공자의 자체 URL과 비교합니다.

## 다음 단계

- [사용자 지정 AI 제공자](custom-ai-providers.md): 저장된 비밀을 사용하는, 서버가 관리하는 AI 제공자를 설정합니다.
- [API 키](api-keys.md): 요청을 인증하기 위한 Phoenix API 키를 관리합니다.
