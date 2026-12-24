<!-- 원문: https://docs.docker.com/reference/cli/docker/model/package/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model package

| 설명 | 모델을 Docker Model OCI 아티팩트로 패키징 |
| - | - |
| **사용법** | `docker model package (--gguf <path> \| --safetensors-dir <path> \| --dduf <path> \| --from <model>) [--license <path>...] [--mmproj <path>] [--context-size <tokens>] [--push] MODEL` |

## 설명

모델을 Docker Model OCI 아티팩트로 패키징합니다.

모델 소스는 다음 중 하나여야 합니다.
--gguf               GGUF 파일(단일 파일 또는 샤딩된 모델의 첫 번째 샤드)
--safetensors-dir    .safetensors 파일과 구성 파일이 포함된 디렉터리
--dduf               .dduf(Diffusers Unified Format) 아카이브
--from               이미 패키징된 기존 모델 참조

기본적으로 패키징된 아티팩트는 로컬 Model Runner 콘텐츠 저장소에 로드됩니다. 대신 모델을 레지스트리에 게시하려면 --push를 사용합니다.

MODEL은 대상 모델 참조를 지정합니다(예: myorg/llama3:8b). --push를 사용할 때 MODEL은 레지스트리가 포함된 정규화된 참조여야 합니다.

패키징 동작:

GGUF
--gguf는 .gguf 파일을 가리켜야 합니다.
샤딩된 모델의 경우 첫 번째 샤드를 가리킵니다. 모든 샤드는 다음을 충족해야 합니다.
• 같은 디렉터리에 있어야 합니다.
• 인덱스가 포함된 이름 규칙을 따라야 합니다(예: model-00001-of-00015.gguf).
모든 샤드는 자동으로 검색되어 함께 패키징됩니다.

Safetensors
--safetensors-dir는 .safetensors 파일과 필수 구성 파일(예: 모델 구성, 토크나이저 파일)이 포함된 디렉터리를 가리켜야 합니다. 디렉터리 아래의 모든 파일(중첩된 하위 디렉터리 포함)은 자동으로 검색됩니다. 각 파일은 별도의 OCI 레이어로 패키징됩니다.

DDUF
--dduf는 .dduf 아카이브 파일을 가리켜야 합니다.

다시 패키징하기
--from은 기존 모델을 다시 패키징합니다. --context-size 같은 일부 속성을 재정의해 원본 모델의 변형을 만들 수 있습니다.

멀티모달 모델
멀티모달 프로젝터 파일을 포함하려면 --mmproj를 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--chat-template` |  | 채팅 템플릿 파일의 절대 경로(Jinja 형식이어야 함) |
| `--context-size` |  | 토큰 단위의 컨텍스트 크기 |
| `--dduf` |  | DDUF 아카이브 파일(Diffusers Unified Format)의 절대 경로 |
| `--format` | `docker` | 출력 아티팩트 형식: "docker"(기본값) 또는 "cncf"(CNCF ModelPack 사양) |
| `--from` |  | 다시 패키징할 기존 모델의 참조 |
| `--gguf` |  | gguf 파일의 절대 경로 |
| `-l, --license` |  | 라이선스 파일의 절대 경로 |
| `--mmproj` |  | 멀티모달 프로젝터 파일의 절대 경로 |
| `--push` |  | 레지스트리에 푸시(설정하지 않으면 모델이 Model Runner 콘텐츠 저장소에 로드됨) |
| `--safetensors-dir` |  | safetensors 파일과 구성이 포함된 디렉터리의 절대 경로 |
