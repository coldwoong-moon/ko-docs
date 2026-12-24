<!-- 원문: https://docs.langchain.com/langsmith/sandbox-download-links | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 샌드박스 다운로드 링크

LangSmith 자격 증명이 필요 없는 링크로 샌드박스의 파일 하나를 공유합니다.

다운로드 링크는 LangSmith 자격 증명을 전달할 수 없는 대상에 샌드박스 파일 하나를 넘겨줍니다. 브라우저 탭, 이메일의 `<a href>`, 웹훅 소비자, 제공한 URL을 가져오는 서드파티 서비스 등이 여기에 해당합니다.

링크에는 자체 토큰이 있습니다. SDK의 `read()`로 파일을 읽으려면 요청마다 워크스페이스 API 키가 필요하지만, 다운로드 링크에는 URL 자체 외에 아무것도 필요하지 않습니다.

!!! note

    이 페이지의 LangSmith 샌드박스 예제에는 `langsmith>=0.18.0`(Python) 또는 `langsmith>=0.16.0`(TypeScript)이 필요합니다. 기존 설치를 업그레이드하려면 `pip install -U langsmith` 또는 `npm install langsmith@latest`를 실행하세요. 코드에서 `SandboxClient`를 사용한다면 [`SandboxClient`에서 마이그레이션하기](sandbox-sdk.md#migrate-from-sandboxclient)를 참고하세요.

## 빠른 시작

```python
from langsmith.sandbox import Sandboxes

sandboxes = Sandboxes()

sb = sandboxes.create_sandbox()
sb.write("/tmp/report.csv", "a,b\n1,2\n")

link = sb.generate_download_url("/tmp/report.csv", expires_in_seconds=3600)
print(link.download_url)
```

URL이 있는 사람은 누구나 LangSmith 자격 증명 없이 파일을 가져올 수 있습니다.

```bash
curl -LO "<download_url>"
```

받는 사람이 다운로드를 마칠 때까지 샌드박스를 유지하세요. 그런 다음 `sb.delete()`를 호출해 정리하세요. `sandboxes.sandbox()` 컨텍스트 관리자는 블록이 끝나면 샌드박스를 삭제하며, 그 후에는 LangSmith로 보내는 새 요청이 파일을 가져올 수 없습니다.

## 링크가 고정되는 대상

LangSmith Cloud에서는 새 링크를 생성하면 파일이 스토리지에 복사됩니다. 링크를 생성하기 전에 파일 쓰기를 마치세요. 파일은 512MiB를 넘을 수 없습니다.

원본 파일을 덮어쓰거나 삭제해도 링크는 그 변경 불가능한 사본을 제공합니다. 업데이트된 내용을 공유하려면 업데이트 쓰기를 마친 뒤 같은 경로에 대한 새 링크를 생성하세요. 새 링크를 생성해도 이전 링크가 무효화되지 않습니다.

링크는 LangSmith API 호스트가 아니라 샌드박스 서비스 도메인을 사용합니다. 다운로드한 콘텐츠는 LangSmith 세션과 분리되어 있습니다.

### 레거시 서명된 링크와 셀프 호스팅 배포

가져오기 요청이 LangSmith에 도달하면 기존 서명된 링크는 원래 경로의 실제 파일을 읽고 중지된 샌드박스를 깨웁니다. 서명된 링크를 생성하는 것은 샌드박스를 깨우지 않습니다. 받는 사람이 아직 링크를 필요로 하는 동안에는 파일을 변경하거나 삭제하지 마세요. 서명된 링크로 업데이트를 공유하려면 새 경로에 쓰고 그 경로에 대한 링크를 생성하세요.

다운로드 사본 스토리지가 없는 셀프 호스팅 배포는 다운로드 링크가 구성되어 있으면 서명된 링크를 사용합니다.

## 링크 만들기

=== "Python"

    ```python
    # No time-based expiry
    link = sb.generate_download_url("/app/report.csv")

    # Expires in an hour
    link = sb.generate_download_url("/app/report.csv", expires_in_seconds=3600)

    # Rendered in the browser instead of downloaded
    link = sb.generate_download_url(
        "/app/page.html",
        content_type="text/html",
        content_disposition="inline",
    )

    print(link.download_url)
    print(link.expires_at)  # None when no expiry is set
    ```

샌드박스 이름으로 링크를 발급하려면 샌드박스 인스턴스 대신 `sandboxes`에서 호출하세요.

=== "Python"

    ```python
    link = sandboxes.generate_download_url("my-sandbox", "/app/report.csv")
    ```

### 옵션

| 옵션 | 기본값 | 효과 |
|--------|---------|--------|
| `expires_in_seconds` | 시간 기반 만료 없음 | LangSmith가 사본을 저장(또는 레거시 서명된 링크를 생성)한 시점부터의 시간(초) |
| `content_type` | `application/octet-stream` | 링크가 응답하는 `Content-Type` |
| `content_disposition` | `attachment` | `attachment`는 다운로드를 유도하고, `inline`은 브라우저가 지원되는 콘텐츠 유형을 표시하게 합니다 |
| `csp_sandbox_flags`(REST 전용) | 생략됨, 가장 제한적인 정책 적용 | 응답의 콘텐츠 보안 정책(CSP) 샌드박스에서 특정 제한을 완화합니다. 예를 들어 `["allow-same-origin"]`은 문서가 다운로드 출처를 사용하게 합니다. |

## CLI에서 링크 만들기

```bash
langsmith sandbox generate-download-url my-sandbox --path /app/report.csv
```

```bash
langsmith sandbox generate-download-url my-sandbox \
  --path /app/page.html \
  --expires-in-seconds 3600 \
  --content-type text/html \
  --content-disposition inline
```

## REST API로 링크 만들기

```bash
curl -X POST \
  "$LANGSMITH_ENDPOINT/api/v2/sandboxes/boxes/{sandbox_name}/download-url" \
  -H "x-api-key: $LANGSMITH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"path": "/app/report.csv", "expires_in_seconds": 3600}'
```

다음은 저장된 사본에 대한 `200` 응답 예시입니다. `token`은 불투명한 값으로 취급하세요.

```json
{
  "download_url": "https://a-k3j5h2g7f6d4s.smithbox.dev/Xy3_Kp9QzL2mN8aB",
  "token": "Xy3_Kp9QzL2mN8aB",
  "expires_at": "2026-04-08T15:30:00Z"
}
```

`expires_in_seconds`를 생략하면 `expires_at`은 `null`입니다.

링크를 발급하려면 자격 증명을 사용한 다운로드에 필요한 것과 같은 접근 권한인 `sandboxes:exec` 권한이 필요합니다. [샌드박스 권한](sandbox-permissions.md)을 참고하세요.

## 링크 가져오기

파일을 다운로드하려면 `GET`을, 응답 헤더를 확인하려면 `HEAD`를 사용하세요. 링크는 부분 다운로드를 위한 `Range`, `If-Range`, `If-None-Match`를 지원합니다. API 키, 쿼리 문자열, 요청 본문은 필요하지 않습니다.

저장된 사본에 대한 링크를 생성하면 원본 파일을 읽기 위해 중지된 샌드박스가 깨어납니다. 사본을 가져오는 것은 샌드박스를 깨우지 않습니다.

## 보안 고려 사항

!!! warning

    다운로드 링크는 URL에 포함된 베어러 자격 증명입니다. 링크를 얻은 사람은 누구나 링크가 유효한 동안 파일을 읽을 수 있습니다. 링크를 비밀번호처럼 다루세요. 신뢰할 수 있는 채널로 보내고, 민감한 파일은 생성할 때 `expires_in_seconds`를 짧게 설정하세요.

- **링크별 취소 불가.** API 키를 삭제하거나 `sandboxes:exec` 권한을 제거해도 이미 생성한 링크는 무효화되지 않습니다. 원본 파일을 삭제해도 저장된 사본에 대한 링크는 무효화되지 않습니다.
- **샌드박스를 삭제하면 링크가 무효화됨.** 샌드박스 삭제가 완료되면 LangSmith로 보내는 새 요청은 다운로드를 가져올 수 없습니다. 브라우저와 공유 캐시는 여전히 캐시된 응답을 제공할 수 있습니다. 만료나 삭제로 이미 다운로드된 사본을 회수할 수는 없습니다. 링크 만료는 접근을 제어할 뿐, 저장된 바이트가 삭제되는 시점을 제어하지 않습니다.
- **응답 격리.** LangSmith는 쿠키나 기타 임의의 게스트 헤더를 전달하지 않습니다. 다운로드 응답은 `X-Content-Type-Options: nosniff`를 사용합니다. 기본적으로 다운로드 응답에는 disposition과 관계없이 `sandbox` 지시어가 있는 콘텐츠 보안 정책이 포함됩니다. 같은 샌드박스의 저장된 사본은 다운로드 출처를 공유합니다. `csp_sandbox_flags`에 `allow-same-origin`을 설정한다면 브라우저 저장소를 공유하면 안 되는 파일에는 별도의 샌드박스를 사용하세요.

## 다운로드 링크와 다른 파일 접근 방식 비교

| | 다운로드 링크 | `read()` | [서비스 URL](sandbox-service-urls.md) |
|---|---|---|---|
| **필요한 자격 증명** | 없음 | 워크스페이스 API 키 | 서비스 토큰 또는 브라우저 쿠키 |
| **범위** | 저장된 파일 사본 하나(서명된 링크는 실제 경로 하나) | 모든 파일 | 샌드박스의 모든 HTTP 서비스 |
| **중지된 샌드박스를 깨움** | 저장된 사본: 생성 시 깨우고 가져올 때는 깨우지 않음. 서명된 링크: LangSmith에서 가져올 때 깨우고 생성 시에는 깨우지 않음 | 예, 읽을 때 | 예, 가져올 때 |
| **공유 가능** | 예 | 아니요 | 예 |

외부 소비자에게 파일 하나를 넘기려면 다운로드 링크를 사용하세요. 파일 바이트를 자신의 코드로 가져오려면 `read()`를 사용하세요. 샌드박스 안에서 실행되는 HTTP 서버에 접근하려면 서비스 URL을 사용하세요.

## 문제 해결

| 오류 | 원인 | 해결 방법 |
|-------|-------|-----|
| **저장된 사본에 대한 링크를 생성할 때 `400`** | 경로가 없거나, 디렉터리이거나, 512MiB보다 큰 파일을 가리킴 | 크기 제한 안에 있는 기존 파일의 절대 경로를 사용하세요 |
| **링크를 생성할 때 `501`** | 이 배포에 다운로드 링크가 구성되어 있지 않음 | 셀프 호스팅 배포에는 샌드박스 서비스 도메인이 필요합니다. [서비스 URL 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#optional-enable-service-urls)를 참고하세요 |
| **가져올 때 `403`** | URL이 유효하지 않거나 만료되었거나, 샌드박스 삭제로 저장된 사본이 제거됨 | URL을 그대로 정확히 복사하세요. 링크가 더 이상 유효하지 않으면 기존 샌드박스에서 새 링크를 생성하세요 |
| **서명된 링크로 가져올 때 `404`** | 파일이나 샌드박스가 더 이상 없음 | 존재하는 파일과 샌드박스에 대한 링크를 생성하세요 |
| **브라우저가 렌더링하지 않고 다운로드함** | 기본 disposition이 `attachment`임 | `content_disposition="inline"`과 명시적인 `content_type`으로 링크를 생성하세요 |
| **링크에 이전 내용이나 불완전한 내용이 표시됨** | 업데이트 전이나 쓰기가 끝나기 전에 LangSmith가 파일을 복사함 | 쓰기가 끝날 때까지 기다린 다음 새 링크를 생성해 공유하세요. 레거시 서명된 링크는 새 파일 경로를 사용하세요 |
