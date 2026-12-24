<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/filesystem/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Filesystem 도구

_파일과 디렉터리를 읽고, 쓰고, 나열하고, 검색하고, 탐색합니다._

## 개요

filesystem 도구를 사용하면 에이전트가 코드베이스를 살펴보고, 파일을 읽고 편집하고, 새 파일을 만들고, 여러 파일을 검색하고, 디렉터리 구조를 탐색할 수 있습니다.

### 경로 해석

경로는 **작업 디렉터리**(에이전트 세션이 시작된 디렉터리 또는 `--working-dir`로 지정한 디렉터리)를 기준으로 해석됩니다.

- **상대 경로**(예: `src/main.go`, `../README.md`)는 작업 디렉터리와 결합됩니다.
- **절대 경로**는 호스트 운영 체제의 자체 구문 그대로 사용됩니다.

    - Unix/Linux/macOS: `/home/user/project/file.txt`
    - Windows: `C:\Users\user\project\file.txt` 또는 `C:/Users/user/project/file.txt`

- **홈 디렉터리 확장**: `~` 또는 `~/`로 시작하는 경로는 사용자의 홈 디렉터리로 확장됩니다.

파일을 찾을 수 없으면 도구는 자세한 정보 없이 "not found"라고 보고합니다.

### 빈 디렉터리 감지

`list_directory`가 빈 디렉터리나 모든 항목이 무시 패턴으로 숨겨진 디렉터리(예: `ignore_vcs: true`일 때 `.git` 폴더만 있는 경우)를 만나면 그 상태를 명시적으로 보고합니다.

- **빈 디렉터리**: "Directory is empty: /path/to/dir"
- **모든 항목이 무시됨**: "Directory has no visible entries (N hidden by ignore patterns): /path/to/dir"

이를 통해 에이전트는 빈 디렉터리와 도구 실패를 구분하여 셸 명령으로 불필요하게 다시 시도하지 않게 됩니다.

## 사용 가능한 도구

| 도구                   | 설명                                                                      |
| ---------------------- | ------------------------------------------------------------------------- |
| `read_file`            | 파일 내용을 읽습니다(파일 전체 또는 텍스트 파일의 줄 범위).               |
| `read_multiple_files`  | 한 번의 호출로 여러 파일을 읽습니다(`read_file`을 여러 번 호출하는 것보다 효율적). |
| `write_file`           | 새 내용으로 파일을 생성하거나 덮어씁니다.                                 |
| `edit_file`            | 기존 파일을 줄 단위로 편집합니다(찾아 바꾸기). 각 편집은 일치시켜 바꿀 비어 있지 않은 `oldText`를 지정해야 하며, 빈 `oldText` 값은 오류와 함께 거부됩니다. |
| `list_directory`       | 지정한 경로의 파일과 디렉터리를 나열합니다(빈 디렉터리는 명시적으로 보고). |
| `directory_tree`       | 디렉터리를 재귀적인 트리로 보여 줍니다.                                   |
| `create_directory`     | 새 디렉터리를 생성합니다(필요하면 상위 디렉터리도 생성).                  |
| `remove_directory`     | 빈 디렉터리를 제거합니다.                                                 |
| `search_files_content` | 여러 파일에서 텍스트 또는 정규식 패턴을 검색합니다.                       |

## edit_file 유효성 검사

`edit_file` 도구는 일련의 찾아 바꾸기 편집을 메모리에서 파일에 적용한 다음, 모든 편집의 유효성이 확인되면 결과를 한 번에 씁니다. 각 편집은 비어 있지 않은 `oldText` 값을 제공해야 합니다.

- **유효**: `{"oldText": "line one", "newText": "LINE ONE"}`
- **유효하지 않음**: `{"oldText": "", "newText": "INJECTED"}`(오류와 함께 거부됨)

빈 `oldText`는 결코 의미 있는 편집이 아닙니다. Go의 `strings.Contains(s, "")`는 항상 `true`이고, `strings.Replace(s, "", new, 1)`은 조용히 오프셋 0에 삽입합니다. 유효성 검사가 없으면 파일 앞에 내용을 덧붙이고도 성공으로 보고하게 됩니다. 이제 도구는 편집의 `oldText`가 비어 있으면 명시적인 오류("oldText must not be empty")를 반환하며, 디스크에 아무 변경도 쓰지 않습니다.

여러 편집이 포함된 시퀀스에서 뒤쪽 편집이 거부되면 전체 작업이 실패하고 파일은 그대로 유지됩니다. 편집은 메모리에서 적용되고 마지막에 한 번만 기록되므로 일부만 적용되는 일은 없습니다.

## 구성

```yaml
toolsets:
  - type: filesystem
```

### 옵션

| 속성 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `ignore_vcs` | boolean | `true` | `true`(기본값)이면 `.git` 디렉터리와 `.gitignore` 패턴이 목록과 검색에서 제외됩니다. 포함하려면 `false`로 설정하세요. |
| `post_edit` | array | `[]` | 경로 패턴과 일치하는 파일을 편집한 후 실행할 명령 |
| `post_edit[].path` | string | — | 파일의 glob 패턴(예: `*.go`, `src/*/*.ts`) |
| `post_edit[].cmd` | string | — | 실행할 명령(편집된 파일 경로에는 `${file}` 사용) |
| `allow_list` | array | `[]` | 도구가 접근할 수 있는 디렉터리입니다. 비어 있으면 제한이 없습니다(기본값). |
| `deny_list` | array | `[]` | 도구가 접근해서는 안 되는 디렉터리입니다. `allow_list`보다 우선합니다. |

### 경로 접근 제어

기본적으로 filesystem 도구에는 제한이 없습니다. 상대 경로는 작업 디렉터리를 기준으로 해석되지만, 절대 경로와 `..` 탐색은 에이전트 프로세스가 접근할 수 있는 어디든 도달할 수 있습니다. 도구 세트를 샌드박스로 제한하려면 `allow_list`, `deny_list` 또는 둘 다 구성하세요.

두 목록의 항목은 다음과 같이 확장됩니다.

- `"."`: 에이전트의 작업 디렉터리
- `"~"` 또는 `"~/..."`: 사용자의 홈 디렉터리
- `"$VAR"` / `"${VAR}"` / `"${env.VAR}"`: 환경 변수 확장
- 절대 경로: 그대로 사용
- 상대 경로: 작업 디렉터리를 기준으로 함

심볼릭 링크는 포함 여부를 검사하기 전에 해석되므로, 허용된 루트 안의 심볼릭 링크를 이용해 루트를 벗어날 수 없습니다. `allow_list`가 설정되면 각 항목은 Go의 [`*os.Root`](https://pkg.go.dev/os#Root)로 열리므로, 커널의 루트 기준 조회 의미 체계가 해석 시점뿐 아니라 I/O 시점에도 `..`와 심볼릭 링크를 통한 탈출을 거부합니다. 두 목록 중 하나라도 구성되면 상위 디렉터리에 있는 것을 포함해 끊어진 심볼릭 링크는 쓰기로 생성할 수 있는 없는 경로로 취급되지 않고 거부됩니다.

```yaml
toolsets:
  - type: filesystem
    # Restrict every operation to the working directory and the user's
    # home folder, then carve credentials out of the home folder.
    allow_list:
      - "."
      - "~"
    deny_list:
      - "~/.ssh"
      - "~/.aws"
```

에이전트가 제공한 경로가 거부되면 도구는 파일 시스템 I/O를 수행하지 않고 구조화된 오류를 반환합니다. 이렇게 하면 모델이 제한을 인식하고 계획을 조정할 수 있습니다.

### 편집 후 훅

에이전트가 파일을 편집한 후 포매팅, 린트 또는 다른 명령을 자동으로 실행합니다. 명령은 각 편집 작업(`write_file` 및 `edit_file`) 후 파일마다 한 번 실행됩니다. 편집된 파일의 절대 경로를 나타내는 자리 표시자로 `${file}`을 사용하세요.

```yaml
toolsets:
  - type: filesystem
    ignore_vcs: false
    post_edit:
      - path: "*.go"
        cmd: "gofmt -w ${file}"
      - path: "*.ts"
        cmd: "prettier --write ${file}"
      - path: "src/*/*.py"
        cmd: "black ${file}"
```

| 속성 | 타입 | 설명 |
| --- | --- | --- |
| `path` | string | 파일 경로와 대조하는 glob 패턴입니다. `*.go`는 모든 `.go` 파일과 일치하고, `src/*/*.ts`는 `src/` 안의 `.ts` 파일과 일치합니다. |
| `cmd` | string | 실행할 셸 명령입니다. `${file}`은 방금 편집된 파일의 절대 경로로 확장됩니다. |

편집 후 명령은 에이전트와 같은 작업 디렉터리에서 실행됩니다. 명령이 0이 아닌 코드로 종료되면 도구는 쓰기 또는 편집은 성공했지만 편집 후 명령이 실패했다고 보고합니다. 편집은 롤백되지 않습니다.

전체 예제는 [`examples/post_edit.yaml`](https://github.com/docker/docker-agent/blob/main/examples/post_edit.yaml)을 참고하세요.
