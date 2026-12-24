<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/convert/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose convert

| 설명 | compose 파일을 플랫폼의 정규 형식으로 변환 |
| - | - |
| **사용법** | `docker compose convert [OPTIONS] [SERVICE...]` |
| **별칭** | `docker compose config` |

## 설명

`docker compose convert`는 대상 플랫폼에 적용될 실제 데이터 모델을 렌더링합니다. Docker Engine과 함께 사용하면 `-f` 플래그로 설정한 Compose 파일을 병합하고, Compose 파일의 변수를 해석하며, 짧은 표기를 정규 형식으로 확장합니다.

docker-compose에서 원활하게 마이그레이션할 수 있도록 이 하위 명령은 `docker compose config` 별칭을 선언합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--format` | `yaml` | 출력 형식을 지정합니다. 값: [yaml \| json] |
| `--hash` |  | 서비스 구성 해시를 한 줄에 하나씩 출력합니다. |
| `--images` |  | 이미지 이름을 한 줄에 하나씩 출력합니다. |
| `--no-consistency` |  | 모델 일관성을 확인하지 않음 - 경고: 유효하지 않은 Compose 출력이 생성될 수 있음 |
| `--no-interpolate` |  | 환경 변수를 보간하지 않습니다. |
| `--no-normalize` |  | compose 모델을 정규화하지 않습니다. |
| `-o, --output` |  | 파일로 저장(기본값은 표준 출력) |
| `--profiles` |  | 프로필 이름을 한 줄에 하나씩 출력합니다. |
| `-q, --quiet` |  | 구성의 유효성만 검사하고 아무것도 출력하지 않습니다. |
| `--resolve-image-digests` |  | 이미지 태그를 다이제스트로 고정합니다. |
| `--services` |  | 서비스 이름을 한 줄에 하나씩 출력합니다. |
| `--volumes` |  | 볼륨 이름을 한 줄에 하나씩 출력합니다. |
