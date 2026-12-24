<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/config/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose config

| 설명 | compose 파일을 파싱하고 해석하여 정규 형식으로 렌더링 |
| - | - |
| **사용법** | `docker compose config [OPTIONS] [SERVICE...]` |

## 설명

`docker compose config`는 Docker Engine에 적용될 실제 데이터 모델을 렌더링합니다. `-f` 플래그로 설정한 Compose 파일을 병합하고, Compose 파일의 변수를 해석하며, 짧은 표기를 정규 형식으로 확장합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--environment` |  | 보간에 사용되는 환경을 출력합니다. |
| `--format` |  | 출력 형식을 지정합니다. 값: [yaml \| json] |
| `--hash` |  | 서비스 구성 해시를 한 줄에 하나씩 출력합니다. |
| `--images` |  | 이미지 이름을 한 줄에 하나씩 출력합니다. |
| `--lock-image-digests` |  | 이미지 다이제스트가 있는 재정의 파일을 생성합니다 |
| `--models` |  | 모델 이름을 한 줄에 하나씩 출력합니다. |
| `--networks` |  | 네트워크 이름을 한 줄에 하나씩 출력합니다. |
| `--no-consistency` |  | 모델 일관성을 확인하지 않음 - 경고: 유효하지 않은 Compose 출력이 생성될 수 있음 |
| `--no-env-resolution` |  | 서비스 env 파일을 해석하지 않음 |
| `--no-interpolate` |  | 환경 변수를 보간하지 않음 |
| `--no-normalize` |  | compose 모델을 정규화하지 않음 |
| `--no-path-resolution` |  | 파일 경로를 해석하지 않음 |
| `-o, --output` |  | 파일로 저장(기본값은 표준 출력) |
| `--profiles` |  | 프로필 이름을 한 줄에 하나씩 출력합니다. |
| `-q, --quiet` |  | 구성의 유효성만 검사하고 아무것도 출력하지 않음 |
| `--resolve-image-digests` |  | 이미지 태그를 다이제스트로 고정 |
| `--services` |  | 서비스 이름을 한 줄에 하나씩 출력합니다. |
| `--variables` |  | 모델 변수와 기본값을 출력합니다. |
| `--volumes` |  | 볼륨 이름을 한 줄에 하나씩 출력합니다. |
