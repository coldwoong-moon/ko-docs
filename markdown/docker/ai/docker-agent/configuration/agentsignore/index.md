<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/agentsignore/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 파일 무시하기

_`.gitignore`와 같은 구문을 사용하는 `.agentsignore` 파일로 에이전트에게서 파일을 숨깁니다._

## 개요

프로젝트에 `.agentsignore` 파일을 두면 에이전트는 그 파일에 나열된 경로를 더 이상 볼 수 없습니다. 일치하는 파일은 디렉터리 목록과 검색에 나타나지 않으며, 이를 대상으로 하는 읽기, 쓰기, 편집은 거부됩니다.

```text
# .agentsignore
secrets.env
*.key
.env.*
build/
docs/**/*.draft.md
!public.key
```

구성할 것은 없습니다. 파일이 있는 것 자체가 사용하겠다는 뜻이며, [파일 시스템 도구 세트](../../tools/filesystem/index.md)가 자동으로 인식합니다.

## 문법

패턴은 Git 자체 파서나 Docker의 `.dockerignore` 파서가 아니라 go-git의 `.gitignore` 파서를 사용합니다. 지원되는 형식은 다음과 같습니다.

| 패턴 | 일치 대상 |
| --- | --- |
| `secrets.env` | 모든 깊이에 있는 해당 이름(`secrets.env`, `config/secrets.env`) |
| `/secrets.env` | 프로젝트 루트에 있는 해당 이름만 |
| `*.key` | 해당 확장자를 가진 모든 파일 |
| `build/` | 해당 디렉터리와 그 아래의 모든 것 |
| `docs/**/*.draft.md` | `**`를 통한 중첩 일치 |
| `!public.key` | 앞선 패턴이 제외한 경로를 다시 포함 |
| `# comment` | 무시됨(빈 줄도 마찬가지) |

## 파일을 찾는 위치

작업 디렉터리 또는 그 상위에서 가장 가까운 `.agentsignore`를 사용하므로, 하위 디렉터리에서 실행을 시작해도 프로젝트의 파일이 적용됩니다. 패턴은 파일이 있는 디렉터리를 기준으로 하며, 이는 git이 `.gitignore`가 있는 디렉터리를 기준으로 삼는 것과 똑같습니다.

`.gitignore`와 달리 **git 저장소가 필요하지 않습니다**. `.agentsignore`는 어떤 디렉터리에서든 동작합니다.

## 영향을 미치는 대상

| 동작 | 효과 |
| --- | --- |
| `list_directory`, `directory_tree` | 일치하는 항목이 생략됨 |
| `search_files_content` | 일치하는 파일을 건너뜀 |
| `read_file`, `read_multiple_files` | 거부됨 |
| `write_file`, `edit_file` | 거부됨(아직 존재하지 않는 파일 포함) |
| `create_directory`, `remove_directory` | 거부됨 |
| `permissions` | 일치하는 deny 규칙이 자동으로 파생되므로 `/permissions`에 표시됨 |

경로는 일치 여부를 확인하기 전에 해석됩니다. 심볼릭 링크, `./` 접두사, `..` 세그먼트가 모두 정규화되므로, 경로를 다르게 적어도 무시된 파일에 접근할 수 없습니다.

`.agentsignore`에 활성 패턴이 하나 이상 있으면 파일 시스템 도구 세트는 이 파일 자체도 숨깁니다. 비어 있거나 주석만 있는 파일은 매처를 만들지 않으며 숨겨지지 않습니다.

!!! note "Note"

    `.agentsignore`는 파일 시스템 도구 세트의 [`ignore_vcs`](../tools/index.md) 옵션과 독립적입니다. `ignore_vcs: false`로 설정하면 `.gitignore` 필터링은 꺼지지만 `.agentsignore` 항목의 숨김은 해제되지 **않습니다**.

## `.gitignore`와의 관계

둘은 별개이며 하는 일의 정도도 다릅니다.

`.gitignore`는 기본적으로 적용되지만(`ignore_vcs`) **표시 필터**로만 작용합니다. gitignore된 파일은 목록과 검색에서 숨겨지지만 `read_file`로는 여전히 열 수 있습니다. 비밀이라기보다 노이즈에 가까운 빌드 출력에는 이 정도가 적절합니다.

`.agentsignore`는 에이전트가 아예 접근해서는 안 되는 콘텐츠를 위한 것이므로 읽기와 쓰기도 차단합니다. 노이즈에는 `.gitignore`를, 시크릿에는 `.agentsignore`를 사용하세요.

## 제한 사항

!!! warning "Warning"

    `.agentsignore`는 파일 시스템 도구 세트를 관장합니다. 샌드박스가 **아닙니다**.

    [`shell`](../../tools/shell/index.md) 도구 세트가 있는 에이전트는 여전히 `cat secrets.env`를 실행할 수 있습니다. 셸은 파일 시스템 도구 세트가 검사하지 않는 명령을 실행하기 때문입니다. [`lsp`](../../tools/lsp/index.md)처럼 자체적으로 파일 시스템에 접근하는 모든 도구 세트도 마찬가지입니다.

    `.agentsignore`는 민감한 파일을 에이전트의 시야와 컨텍스트에서 제외하는 강력한 기본 수단으로 여기되, 적극적으로 접근하려는 에이전트를 막는 경계로 여기지는 마세요. 실제 경계가 필요하면 `shell`을 제한하는 [권한](../permissions/index.md)과 함께 사용하거나 [샌드박스 모드](../sandbox/index.md)로 실행하세요.

파생된 권한 규칙도 같은 이유로 최선의 노력 수준입니다. 권한 패턴은 경로를 먼저 해석하지 않고 모델이 작성한 그대로의 인수 문자열과 일치시키므로, `./secrets.env`가 `secrets.env`에 대해 작성된 규칙을 빠져나갈 수 있습니다. 파일 시스템 도구 세트 자체의 검사는 경로를 먼저 해석하며, 실제로 적용을 강제하는 부분은 이 검사입니다.

## 예

```text
# .agentsignore

# Secrets
.env
.env.*
secrets.env
*.pem
*.key
# This one is safe to read
!public.key

# Credentials directories
.aws/
.ssh/

# Large build output the agent doesn't need
build/
dist/
node_modules/
```
