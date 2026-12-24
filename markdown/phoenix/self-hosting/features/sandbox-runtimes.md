<!-- 원문: https://arize.com/docs/phoenix/self-hosting/features/sandbox-runtimes | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 샌드박스 백엔드

셀프 호스팅 Phoenix에서 코드 평가자를 실행하는 샌드박스 제공자를 설정합니다.

Phoenix는 코드 평가자(와 코드를 실행해야 하는 다른 LLM 기반 워크로드)를 샌드박스 안에서 실행합니다. 일부 샌드박스 제공자는 공식 `arizephoenix/phoenix` 컨테이너에서 바로 사용할 수 있습니다. 나머지는 추가 설정이 필요합니다. **Settings → Sandboxes**의 상태 배지가 어떤 제공자가 준비되었는지 보여 줍니다.

!!! warning

    **로컬 샌드박스(Deno, WebAssembly, Monty)는 간단한 코드 평가 전용입니다.** 환경 변수, 네트워크 접근, 서드파티 의존성은 호스팅 샌드박스(E2B, Daytona, Vercel, Modal)에서**만** 지원됩니다.

## Settings → Sandboxes에서 상태 읽기

**Settings → Sandboxes** 페이지의 각 제공자에는 코드를 실행할 준비가 되었는지 알려 주는 상태가 표시됩니다.

- **Available**: 제공자가 설치되고 설정되어 사용할 준비가 되었습니다.
- **Not installed**: 제공자의 선택적 Python 패키지가 설치되어 있지 않습니다. 활성화하려면 해당하는 Phoenix extra를 설치하세요(예: `pip install 'arize-phoenix[e2b]'`).
- **Missing credentials**: 제공자는 설치되어 있지만 사용하려면 먼저 자격 증명(API 키, 토큰 등)을 입력해야 합니다.
- **Unavailable**: 호스트에 무언가 빠져 있습니다. 예를 들어 Deno 바이너리가 설치되어 있지 않거나 Python WebAssembly 런타임을 찾을 수 없습니다. 상태 옆의 텍스트가 무엇이 빠졌는지 정확히 알려 줍니다.
- **Disabled**: 관리자가 [허용 목록](#restricting-which-providers-are-allowed)으로 이 제공자를 제외했습니다. 이 상태는 다른 모든 것보다 우선합니다. 완전히 동작하는 제공자라도 허용 목록에 없으면 비활성화된 것으로 표시됩니다.

## 바로 사용할 수 있는 것

공식 `arizephoenix/phoenix` 컨테이너를 배포하면 다음 제공자를 즉시 사용할 수 있습니다.

- **Deno(로컬)**: Phoenix 안에서 TypeScript를 실행합니다. Deno 바이너리는 컨테이너에 포함되어 있습니다.
- **WebAssembly(로컬)**: WebAssembly Python 인터프리터를 사용해 Phoenix 안에서 Python을 실행합니다. 인터프리터는 컨테이너에 포함되어 있습니다.
- **Monty(로컬)**: Phoenix 서버에서 제한된 Python을 실행합니다. Monty는 Phoenix와 함께 제공되므로 컨테이너 밖에서도 추가 설정 없이 동작합니다.
- **호스팅 제공자(E2B, Modal, Daytona, Vercel)**: 통합 코드가 컨테이너 안에 들어 있으므로 자격 증명만 추가하면 각각 **Available**이 됩니다.

공식 컨테이너를 사용하지 않는다면(예: 자신의 호스트에 `pip install arize-phoenix`로 Phoenix를 설치했거나 사용자 지정 이미지를 빌드하는 경우) Deno와 WebAssembly의 런타임 도구, 그리고 호스팅 제공자에 해당하는 Phoenix extra를 설치해야 합니다. 아래의 [컨테이너를 사용하지 않는 배포](#non-container-deployments)를 참고하세요.

## 컨테이너에 포함된 백엔드

공식 `arizephoenix/phoenix` 이미지에는 Deno와 WebAssembly 런타임이 포함되어 있어 운영자가 별도로 조치하지 않아도 동작합니다.

### Deno

`deno` 바이너리는 컨테이너 이미지에 포함되어 있고 기본 `PATH`에 있습니다. Phoenix가 자동으로 찾으므로 환경 변수나 추가 설정이 필요하지 않습니다.

### WebAssembly(CPython WASM)

컨테이너에는 Python WebAssembly 런타임이 이미 들어 있고 `PHOENIX_WASM_BINARY_PATH` 환경 변수가 그 런타임을 가리키도록 미리 설정되어 있습니다. WebAssembly 샌드박스는 바로 동작합니다. 처음 사용할 때 다운로드하지 않으며, 쓰기 가능한 캐시 디렉터리나 네트워크 접근도 필요하지 않습니다(에어갭 배포에서도 실행됩니다).

`PHOENIX_WASM_BINARY_PATH`를 직접 재정의하면 Phoenix는 그 경로의 파일만 사용하며 다운로드로 대체하지 않습니다. 파일이 없거나 읽을 수 없으면 Phoenix가 시작되지 않습니다. 시작한 뒤에 파일이 제거되면 **Settings → Sandboxes**에서 WebAssembly 샌드박스가 **Unavailable**로 표시됩니다.

## 컨테이너를 사용하지 않는 배포

공식 컨테이너 밖에서 Phoenix를 실행한다면(예: VM에서 `pip install arize-phoenix`, 사용자 지정 Docker 이미지, `arizephoenix/phoenix`를 사용하지 않는 플랫폼) 로컬 제공자를 위해 해당 런타임을 호스트에 설치해야 합니다.

### Deno

Phoenix 프로세스의 `PATH`에 `deno` 바이너리가 있도록 Deno 런타임을 설치하세요. 플랫폼별 방법은 [공식 Deno 설치 안내](https://deno.land/install)를 참고하세요. 프로세스 `PATH`에 있는 디렉터리라면 어디든 됩니다.

### WebAssembly(CPython WASM)

WebAssembly 런타임을 사용할 수 있도록 `wasm` extra와 함께 Phoenix를 설치하세요.

```bash
pip install 'arize-phoenix[wasm]'
```

이 extra가 없으면 WASM 제공자가 **Not installed**로 표시됩니다.

기본적으로 Phoenix는 서버가 시작될 때 GitHub에서 Python WebAssembly 바이너리를 다운로드하고, 체크섬을 확인하고, Phoenix 작업 디렉터리에 캐시합니다. 다운로드에 실패하면 Python 평가자를 처음 실행할 때 다시 시도합니다. `PHOENIX_ALLOWED_SANDBOX_PROVIDERS`가 `WASM`을 허용하지 않으면 Phoenix는 다운로드를 건너뜁니다.

`PHOENIX_ALLOW_EXTERNAL_RESOURCES=false`이면 Phoenix는 바이너리를 절대 다운로드하지 않습니다. WebAssembly 샌드박스를 사용하려면 `PHOENIX_WASM_BINARY_PATH`를 설정하세요.

다운로드를 허용할 수 없다면(예: 에어갭 서버나 읽기 전용 파일 시스템) 바이너리를 직접 제공하고 Phoenix에 위치를 알려 주세요.

```bash
export PHOENIX_WASM_BINARY_PATH=/path/to/python-3.12.0.wasm
```

`PHOENIX_WASM_BINARY_PATH`를 설정하면 Phoenix는 그 파일만 사용합니다. Phoenix가 시작될 때 파일이 없으면 서버는 다운로드로 대체하지 않고 오류와 함께 종료됩니다.

### 호스팅 제공자

각 호스팅 제공자는 별도의 Phoenix extra로 제공되며 자체 자격 증명을 사용합니다. 공식 `arizephoenix/phoenix` 컨테이너에는 이미 네 가지 extra가 모두 포함되어 있습니다. 사용자 지정 이미지나 일반 `pip install arize-phoenix`로 실행할 때만 이 중 하나를 설치하면 됩니다.

```bash
pip install 'arize-phoenix[e2b]'      # E2B
pip install 'arize-phoenix[modal]'    # Modal
pip install 'arize-phoenix[daytona]'  # Daytona
pip install 'arize-phoenix[vercel]'   # Vercel Sandbox (Python and TypeScript)
```

각 호스팅 제공자에 필요한 자격 증명을 추가하세요. 예를 들어 `E2B_API_KEY`, `MODAL_TOKEN_ID`와 `MODAL_TOKEN_SECRET`, 또는 Vercel의 토큰/프로젝트/팀 세 가지 값입니다. Phoenix 서버에서 환경 변수로 설정하거나 **Settings → Sandboxes**의 제공자 행에 직접 붙여 넣을 수 있습니다. 각 제공자의 자격 증명 변수 전체 목록은 아래의 [호환성 표](#compatibility-matrix)에 있습니다.

## 허용할 제공자 제한하기

배포에서 사용할 수 있는 샌드박스 제공자를 제한하려면 `PHOENIX_ALLOWED_SANDBOX_PROVIDERS` 환경 변수를 허용할 제공자의 쉼표로 구분된 목록으로 설정하세요. 이 변수는 대소문자를 구분하지 않습니다.

- **설정하지 않으면** 지원되는 모든 제공자가 허용됩니다(기본값).
- **`NONE`으로 설정하면** 모든 샌드박스 제공자가 비활성화됩니다.
- **하나 이상의 제공자 이름으로 설정하면** 그 제공자만 허용됩니다. 유효한 이름은 `WASM`, `DENO`, `MONTY`, `E2B`, `DAYTONA`, `VERCEL`, `MODAL`, `DOCKER`입니다(대소문자를 구분하지 않으므로 소문자도 됩니다). 오타 때문에 제공자가 조용히 비활성화되는 일이 없도록, 알 수 없는 이름이 있으면 Phoenix가 시작되지 않습니다.

```bash
export PHOENIX_ALLOWED_SANDBOX_PROVIDERS=WASM,DENO   # allow local sandboxes only
export PHOENIX_ALLOWED_SANDBOX_PROVIDERS=NONE        # disable every sandbox
```

허용 목록에 없는 제공자는 **Settings → Sandboxes**에 **Disabled** 상태와 "Disabled on the server." 툴팁으로 표시됩니다. Phoenix가 시작될 때 시작 로그에도 제공자별 요약이 표시됩니다.

```
|  📦 Code Sandbox Providers 📦
|  - DAYTONA: ❌ Disabled
|  - DENO: ✅ Allowed
|  - WASM: ✅ Allowed
```

허용 목록은 샌드박스가 코드를 실행할 수 있는지만 제어하며 아무것도 삭제하지 않습니다. 허용되지 않은 제공자에 대해 이미 저장한 샌드박스 설정은 유지되며, 그 제공자를 허용하는 순간 다시 사용할 수 있습니다.

## 호환성 표

컨테이너 준비 열은 `arizephoenix/phoenix` 이미지의 설치 후 상태를 나타냅니다.

| 제공자(종류) | 언어 | 컨테이너 준비 | 컨테이너 밖에서의 추가 설정 | 자격 증명 | 런타임 위치 |
| :-- | :-- | :-- | :-- | :-- | :-- |
| **Deno(로컬)** (`DENO`) | TypeScript | 예. `deno`가 이미지에 포함됨 | `PATH`에 Deno 설치 | 없음 | Phoenix 서버 |
| **WebAssembly(로컬)** (`WASM`) | Python | 예. Python WebAssembly 런타임이 이미지에 포함됨 | `pip install 'arize-phoenix[wasm]'`, 선택적으로 `PHOENIX_WASM_BINARY_PATH` 설정 | 없음 | Phoenix 서버 |
| **Monty(로컬)** (`MONTY`) | Python(제한됨) | 예. Phoenix와 함께 제공됨 | 없음 | 없음 | Phoenix 서버 |
| **E2B** (`E2B`) | Python | 자격 증명이 있으면 준비됨. 이미 컨테이너에 있음 | `pip install 'arize-phoenix[e2b]'` | `E2B_API_KEY` | E2B 클라우드 |
| **Daytona** (`DAYTONA`) | Python, TypeScript | 자격 증명이 있으면 준비됨. 이미 컨테이너에 있음 | `pip install 'arize-phoenix[daytona]'` | `DAYTONA_API_KEY` | Daytona 클라우드 |
| **Vercel Sandbox** (`VERCEL`) | Python, TypeScript | 자격 증명이 있으면 준비됨. 이미 컨테이너에 있음 | `pip install 'arize-phoenix[vercel]'` | `VERCEL_TOKEN` + `VERCEL_PROJECT_ID` + `VERCEL_TEAM_ID` ([인증 문서](https://vercel.com/docs/vercel-sandbox/concepts/authentication)) | Vercel 클라우드 |
| **Modal** (`MODAL`) | Python | 자격 증명이 있으면 준비됨. 이미 컨테이너에 있음 | `pip install 'arize-phoenix[modal]'` | `MODAL_TOKEN_ID` + `MODAL_TOKEN_SECRET` | Modal 클라우드 |
| **Docker Sandboxes** (`DOCKER`) | Python, TypeScript | 자격 증명이 있으면 준비됨. extra 불필요 | 없음 | `DOCKER_ID` + `sandbox:use`가 있는 `DOCKER_PAT` ([인증 문서](https://docs.docker.com/ai/sandboxes-api/authentication/)) | Docker 클라우드 |

!!! info

    "컨테이너 준비"는 필요한 코드나 바이너리가 공식 `arizephoenix/phoenix` 이미지 안에 이미 있다는 뜻입니다. 호스팅 제공자는 자격 증명을 입력해야 상태가 **Missing credentials**에서 **Available**로 바뀝니다. 로컬 제공자(Deno, WebAssembly, Monty)는 컨테이너가 시작되는 순간 **Available**이 됩니다.

!!! info

    **Vercel 자격 증명을 찾는 곳.** 개인 액세스 토큰은 `VERCEL_TOKEN`으로 저장하며 [Account Settings → Tokens](https://vercel.com/account/tokens)에서 만듭니다. 프로젝트의 리소스 ID는 `VERCEL_PROJECT_ID`로 저장하며 Project Settings → General에서 찾을 수 있습니다. 팀의 리소스 ID는 `VERCEL_TEAM_ID`로 저장하며 `https://vercel.com/teams/<your-team>/settings#team-id`에서 찾을 수 있습니다. 전체 프로비저닝 단계: [Vercel Sandbox 인증](https://vercel.com/docs/vercel-sandbox/concepts/authentication).

## 문제 해결

**Settings → Sandboxes**의 각 제공자에는 상태가 표시되고, 문제가 있으면 무엇이 빠졌는지 설명하는 짧은 메시지가 표시됩니다. 가장 흔한 메시지 세 가지는 다음과 같습니다.

### "WebAssembly binary not found at the configured path" 메시지

`PHOENIX_WASM_BINARY_PATH`가 설정되어 있지만 Phoenix가 시작된 뒤 그 경로의 파일이 제거되었을 때 표시됩니다. Phoenix는 설정된 경로만 사용하며 다운로드로 대체하지 않습니다.

해결 방법:

- 파일이 예상한 위치에 있는지 확인하세요. 컨테이너에 마운트한다면 볼륨 마운트가 올바른지 확인하세요.
- 공식 `arizephoenix/phoenix` 이미지를 사용한다면 `PHOENIX_WASM_BINARY_PATH`를 기본값으로 두세요. 바이너리는 이미 올바른 위치에 있습니다.
- Phoenix가 바이너리를 다운로드하게 하려면 `PHOENIX_WASM_BINARY_PATH` 설정을 해제하고 Phoenix를 다시 시작하세요.

### "WebAssembly binary will be downloaded on first use" 메시지

컨테이너를 사용하지 않는 설치에서 시작할 때의 다운로드가 실패했을 때 표시됩니다. 첫 Python 평가는 다운로드를 다시 시도하느라 잠시 멈추며, 그 뒤에는 바이너리가 로컬에 캐시됩니다. 다운로드에는 GitHub에 대한 아웃바운드 네트워크 접근이 필요합니다.

해결 방법(다운로드를 허용할 수 없는 경우):

- 바이너리를 미리 프로비저닝하고 `PHOENIX_WASM_BINARY_PATH`가 그 바이너리를 가리키게 설정하세요. 전체 단계는 위의 [컨테이너를 사용하지 않는 배포](#non-container-deployments)를 참고하세요.

### "Deno not found" 메시지

Phoenix가 Deno 바이너리를 실행하려 하지만 시스템의 `PATH`에서 찾을 수 없을 때 표시됩니다.

해결 방법:

- **컨테이너가 아닌 호스트:** Deno를 설치하고([Deno 설치 안내](https://deno.land/install) 참고) Phoenix를 실행하는 사용자가 `PATH`에서 찾을 수 있는지 확인하세요.
- **공식 `arizephoenix/phoenix` 컨테이너:** Deno는 미리 설치되어 있고 기본 `PATH`에 있습니다. 컨테이너 안에서 여전히 이 오류가 보인다면, 배포가 포함된 바이너리를 가리는 방식으로 `PATH`를 재정의하거나 엔트리포인트를 교체하고 있는 것입니다. 기본값으로 되돌리세요.
