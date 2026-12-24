<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/file/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# File 도구

_디렉터리 작업이나 검색 작업을 노출하지 않고 개별 파일을 읽고, 쓰고, 편집합니다._

## 개요

file 도구 세트는 [파일 시스템 도구 세트](../filesystem/index.md)에서 필요한 부분만 추린 하위 집합입니다. 파일 시스템 구현을 재사용하며 다음 도구만 노출합니다.

| 도구 | 설명 |
| --- | --- |
| `read_file` | 파일 전체 또는 선택한 줄 범위를 읽습니다. 텍스트와 이미지를 지원합니다. |
| `write_file` | 파일을 생성하거나 기존 파일을 완전히 덮어씁니다. |
| `edit_file` | 기존 파일에 하나 이상의 정확한 텍스트 치환을 적용합니다. |

에이전트가 이미 알고 있는 파일로 작업해야 하지만 디렉터리를 나열하거나, 디렉터리 트리를 만들거나, 파일 내용을 검색하거나, 디렉터리를 생성 및 제거해서는 안 될 때 이 도구 세트를 사용하세요.

## 구성

```yaml
toolsets:
  - type: file
```

file 도구 세트는 파일 시스템 도구 세트의 경로 및 편집 옵션을 지원합니다.

| 속성 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `post_edit` | array | `[]` | 일치하는 경로에 대해 `write_file` 또는 `edit_file` 이후에 실행할 명령입니다. |
| `allow_list` | array | `[]` | 도구가 접근할 수 있는 디렉터리입니다. 비어 있으면 제한이 없습니다. |
| `deny_list` | array | `[]` | 도구가 접근해서는 안 되는 디렉터리입니다. `allow_list`보다 우선합니다. |

경로는 에이전트의 작업 디렉터리를 기준으로 해석됩니다. 홈 디렉터리 확장, 절대 경로, 접근 제어, 심볼릭 링크 보호, 편집 후 훅, `.agentsignore` 처리는 [파일 시스템 도구 세트](../filesystem/index.md)에 문서화된 것과 똑같이 동작합니다.

```yaml
toolsets:
  - type: file
    allow_list:
      - "."
    deny_list:
      - ".env"
    post_edit:
      - path: "*.go"
        cmd: "gofmt -w ${file}"
```
