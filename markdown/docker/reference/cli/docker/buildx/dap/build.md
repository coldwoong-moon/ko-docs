<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/dap/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx dap build

| 설명 | 빌드 시작 |
| - | - |
| **사용법** | `docker buildx dap build [OPTIONS] PATH \| URL \| -` |

## 설명

[디버그 어댑터 프로토콜](https://microsoft.github.io/debug-adapter-protocol/overview)을 사용하여 디버거 UI와 통신하는 디버그 세션을 시작합니다.

인수는 `build`와 같습니다.

!!! note "Note"

    `buildx dap build` 명령에는 필요한 경우 향후 하위 호환되지 않는 기능이 추가될 수 있습니다. 명령을 개선하고 기능을 더 확장하기 위한 피드백을 기다리고 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--add-host` |  | 사용자 지정 호스트-IP 매핑 추가(형식: `host:ip`) |
| `--allow` |  | 추가 특권 권한(entitlement) 허용(예: `network.host`, `security.insecure`, `device`, `buildx.local.delete`) |
| `--annotation` |  | 이미지에 어노테이션 추가 |
| `--attest` |  | 증명(attestation) 매개변수(형식: `type=sbom,generator=image`) |
| `--build-arg` |  | 빌드 시점 변수 설정 |
| `--build-context` |  | 추가 빌드 컨텍스트(예: name=path) |
| `--cache-from` |  | 외부 캐시 소스(예: `user/app:cache`, `type=local,src=path/to/dir`) |
| `--cache-to` |  | 캐시 내보내기 대상(예: `user/app:cache`, `type=local,dest=path/to/dir`) |
| `--call` | `build` | 빌드 평가 메서드 설정(`check`, `outline`, `targets`) |
| `--cgroup-parent` |  | 빌드 중 `RUN` 명령어의 부모 cgroup 설정 |
| `--check` |  | `--call=check`의 축약형 |
| `-f, --file` |  | Dockerfile 이름(기본값: `PATH/Dockerfile`) |
| `--iidfile` |  | 이미지 ID를 파일에 쓰기 |
| `--label` |  | 이미지 메타데이터 설정 |
| `--load` |  | `--output=type=docker`의 축약형 |
| `--metadata-file` |  | 빌드 결과 메타데이터를 파일에 쓰기 |
| `--network` |  | 빌드 중 `RUN` 명령어의 네트워킹 모드 설정 |
| `--no-cache` |  | 이미지를 빌드할 때 캐시를 사용하지 않음 |
| `--no-cache-filter` |  | 지정한 스테이지를 캐시하지 않음 |
| `-o, --output` |  | 출력 대상(형식: `type=local,dest=path`) |
| `--platform` |  | 빌드의 대상 플랫폼 설정 |
| `--policy` |  | 정책 구성(형식: `filename=path[,filename=path][,reset=true\|false][,disabled=true\|false][,strict=true\|false][,log-level=level]`) |
| `--progress` | `auto` | 진행 상황 출력 유형 설정(`auto`, `none`,  `plain`, `quiet`, `rawjson`, `tty`). 컨테이너 출력을 표시하려면 plain 사용 |
| `--provenance` |  | `--attest=type=provenance`의 축약형 |
| `--pull` |  | 참조된 모든 이미지를 항상 풀하도록 시도 |
| `--push` |  | `--output=type=registry,unpack=false`의 축약형 |
| `-q, --quiet` |  | 빌드 출력을 숨기고 성공 시 이미지 ID 출력 |
| `--resource` |  | 빌드 컨테이너의 리소스 제한(형식: `memory=2g`, `cpu-quota=50000`) |
| `--sbom` |  | `--attest=type=sbom`의 축약형 |
| `--secret` |  | 빌드에 노출할 시크릿(형식: `id=mysecret[,src=/local/secret]`) |
| `--shm-size` |  | 빌드 컨테이너의 공유 메모리 크기 |
| `--ssh` |  | 빌드에 노출할 SSH 에이전트 소켓 또는 키(형식: `default\|<id>[=<socket>\|<key>[,<key>]]`) |
| `-t, --tag` |  | 이미지 식별자(형식: `[registry/]repository[:tag]`) |
| `--target` |  | 빌드할 대상 빌드 스테이지 설정 |
| `--ulimit` |  | ulimit 옵션 |

## 예제

### launch 요청 인수 {#launch-config}

다음 [launch 요청 인수](https://microsoft.github.io/debug-adapter-protocol/specification#Requests_Launch)가 지원됩니다. 이 인수는 launch 요청의 일부로 JSON 본문에 담겨 전송됩니다.

| 이름 | 타입 | 기본값 | 설명 |
|:--------------------|:--------------|:-------------|:-----------------------------------------------------------------------------|
| `dockerfile` | `string` | `Dockerfile` | Dockerfile의 이름 |
| `contextPath` | `string` | `.` | 빌드의 컨텍스트 경로 설정(보통 첫 번째 위치 인수) |
| `target` | `string` |  | 빌드할 대상 빌드 스테이지 설정 |
| `stopOnEntry` | `boolean` | `false` | 첫 번째 명령어에서 중지 |

### 추가 인수 {#additional-args}

명령줄 인수는 일반 빌드 명령에 전달하는 것과 같은 방식으로 디버그 어댑터에 전달할 수 있으며 해당 값을 설정합니다.
launch 요청 인수가 설정되어 있으면 명령줄 인수보다 우선합니다.

디버그 확장은 launch 구성에 `args`와 `builder` 항목을 포함해야 합니다. 이 항목들은 도구 호출 시 바이너리에 전달되는 인수를 수정합니다.
`builder`는 실행 파일 바로 뒤에 `--builder <arg>`를 추가하고, `args`는 도구 호출의 끝에 덧붙입니다.
예를 들어 Visual Studio Code에서 launch 구성이 다음과 같다면,

```json
{
    "args": ["--build-arg", "FOO=AAA"]
    "builder": ["mybuilder"]
}
```

디버그 어댑터는 `docker buildx --builder mybuilder dap build --build-arg FOO=AAA`로 호출됩니다.
