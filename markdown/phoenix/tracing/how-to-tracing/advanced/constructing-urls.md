<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/advanced/constructing-urls | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 공유 가능한 URL 구성하기

사람이 읽을 수 있는 식별자로 프로젝트, 트레이스, 스팬, 세션에 직접 링크합니다

Phoenix는 프로젝트 이름이나 OpenTelemetry 트레이스 ID처럼 이미 알고 있는 식별자로 리소스에 링크할 수 있는 리디렉션 URL을 제공하므로, Phoenix의 내부 ID를 먼저 조회할 필요가 없습니다. 이 URL은 안정적이고 공유할 수 있으며 북마크, 대시보드, 런북, CI/CD 통합에 유용합니다.

## URL 패턴

모든 리디렉션 URL은 `{phoenix_host}/redirects/...` 패턴을 따르며 해당하는 Phoenix 페이지로 연결됩니다.

| 리소스 | URL 패턴 | 식별자 |
| --- | --- | --- |
| 프로젝트 | `/redirects/projects/{project_name}` | 프로젝트 이름(예: `default`) |
| 트레이스 | `/redirects/traces/{trace_id}` | OpenTelemetry 트레이스 ID |
| 스팬 | `/redirects/spans/{span_id}` | OpenTelemetry 스팬 ID |
| 세션 | `/redirects/sessions/{session_id}` | 세션 ID |
| 프롬프트 태그 | `/redirects/prompts/{prompt_id}/tags/{tag_name}` | 프롬프트 전역 ID + 태그 이름 |

## 예제

### 이름으로 프로젝트에 링크하기

```
https://my-phoenix.example.com/redirects/projects/default
```

이름이 `default`인 프로젝트를 확인하고 해당 프로젝트 페이지로 리디렉션합니다. `PHOENIX_PROJECT_NAME` 환경 변수나 `register()` 호출에서 프로젝트 이름을 알고 있을 때 유용합니다.

### OpenTelemetry 트레이스 ID로 트레이스에 링크하기

```
https://my-phoenix.example.com/redirects/traces/abc123def456
```

트레이스 세부 정보 보기로 리디렉션합니다. 트레이스 ID는 OpenTelemetry SDK 출력이나 로그에서 보는 것과 같습니다.

### OpenTelemetry 스팬 ID로 스팬에 링크하기

```
https://my-phoenix.example.com/redirects/spans/789abc012def
```

해당 스팬이 선택된 트레이스 보기로 리디렉션합니다.

### 세션 ID로 세션에 링크하기

```
https://my-phoenix.example.com/redirects/sessions/user-session-42
```

상위 프로젝트 안의 세션 세부 정보 보기로 리디렉션합니다.

## 오류 처리

식별자가 기존 리소스와 일치하지 않으면 Phoenix가 오류 페이지를 표시합니다. 리소스가 삭제되었거나 식별자의 철자가 틀린 경우에 발생할 수 있습니다.

!!! tip

    특수 문자(예: 공백)가 있는 이름과 ID는 URL 인코딩해야 합니다: `/redirects/projects/my%20project`.

## 다음 단계

- [프로젝트 평가자](../../../evaluation/project-evaluators/overview.md): 프로젝트에 새 스팬, 트레이스, 세션이 도착할 때 평가합니다.
