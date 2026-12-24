<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/build/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose build

| 설명 | 서비스 빌드 또는 재빌드 |
| - | - |
| **사용법** | `docker compose build [OPTIONS] [SERVICE...]` |

## 설명

서비스는 한 번 빌드된 다음 태그가 지정되며, 기본 태그는 `project-service`입니다.

Compose 파일에서 [image](https://github.com/compose-spec/compose-spec/blob/main/spec.md#image) 이름을 지정하면, 먼저 변수를 치환한 다음 해당 이름으로 이미지에 태그가 지정됩니다. [변수 보간](https://github.com/compose-spec/compose-spec/blob/main/spec.md#interpolation)을 참고하세요.

서비스의 `Dockerfile`이나 빌드 디렉터리의 내용을 변경한 경우 `docker compose build`를 실행하여 재빌드합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--build-arg` |  | 서비스의 빌드 시점 변수 설정 |
| `--builder` |  | 사용할 빌더 설정 |
| `--check` |  | 빌드 구성 확인 |
| `-m, --memory` |  | 빌드 컨테이너의 메모리 제한을 설정합니다. BuildKit에서는 지원되지 않습니다. |
| `--no-cache` |  | 이미지를 빌드할 때 캐시를 사용하지 않음 |
| `--print` |  | 동등한 bake 파일 출력 |
| `--provenance` |  | 출처 증명 추가 |
| `--pull` |  | 항상 더 새로운 버전의 이미지를 풀하도록 시도 |
| `--push` |  | 서비스 이미지 푸시 |
| `-q, --quiet` |  | 빌드 출력 숨기기 |
| `--sbom` |  | SBOM 증명 추가 |
| `--ssh` |  | 서비스 이미지를 빌드할 때 사용할 SSH 인증을 설정합니다. (기본 SSH 에이전트를 사용하려면 'default' 사용) |
| `--with-dependencies` |  | 의존성도 (전이적으로) 빌드 |
