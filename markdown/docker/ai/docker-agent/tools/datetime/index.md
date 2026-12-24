<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/datetime/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 날짜 및 시간 도구

_모델이 선택한 형식으로 현재 날짜, 시간 또는 날짜와 시간을 가져옵니다._

## 개요

`datetime` 도구 세트는 읽기 전용 도구인 `get_datetime` 하나를 노출합니다. 호출할 때마다 현재 시계를 읽고 서식이 지정된 문자열만 반환합니다. 셸이나 외부 서비스가 필요 없으며, 네이티브 빌드와 브라우저 빌드에서 작동합니다.

## 구성

```yaml
agents:
  root:
    model: openai/gpt-5-mini
    instruction: Use get_datetime for the current date or time.
    toolsets:
      - type: datetime
```

도구 세트별 구성은 필요 없습니다. 모델이 각 도구 호출에서 형식과 선택적 시간대를 고릅니다.

## 도구 인수

| 인수 | 필수 | 설명 |
| --- | --- | --- |
| `format` | 예 | 기준 시각 `Mon Jan 2 15:04:05 MST 2006`을 바탕으로 한 Go 시간 레이아웃입니다. |
| `timezone` | 아니요 | `Europe/Paris`, `America/New_York`, `UTC`와 같은 IANA 시간대입니다. 기본값은 호스트의 로컬 시간대이며, `Local`로도 선택할 수 있습니다. |

필요한 부분만 포함하는 레이아웃을 선택하세요.

| 원하는 출력 | `format` | 결과 예시 |
| --- | --- | --- |
| 날짜 | `2006-01-02` | `2026-10-07` |
| 시간 | `15:04:05` | `23:04:05` |
| 12시간제 시간 | `3:04 PM` | `11:04 PM` |
| RFC3339 날짜와 시간 | `2006-01-02T15:04:05Z07:00` | `2026-10-07T23:04:05Z` |
| 긴 날짜 | `Monday, January 2, 2006` | `Wednesday, October 7, 2026` |

예를 들면 다음과 같습니다.

```json
{"format":"2006-01-02T15:04:05Z07:00","timezone":"UTC"}
```

결과는 레이블이나 JSON 래퍼가 없는 일반 텍스트입니다(예: `2026-10-07T23:04:05Z`).

`strftime` 지시자(`%Y-%m-%d`)나 `YYYY-MM-DD` 같은 토큰이 아니라 Go 레이아웃을 사용하세요. 레이아웃의 리터럴 텍스트는 유지됩니다. 더 많은 형식은 [Go 시간 레이아웃 문서](https://pkg.go.dev/time#Layout)를 참고하세요. 비어 있거나 공백만 있는 형식과 알 수 없는 시간대는 도구 오류를 반환합니다.

이 도구는 부작용이 없으며 `ReadOnlyHint`를 가집니다. 승인은 여전히 세션의 [안전 모드와 권한 규칙](../../configuration/permissions/index.md)에 따라 달라집니다.

[구성 예시](https://github.com/docker/docker-agent/blob/main/examples/datetime.yaml)를 참고하세요.
