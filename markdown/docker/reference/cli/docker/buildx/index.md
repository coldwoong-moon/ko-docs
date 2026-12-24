<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx

| 설명 | Docker Buildx |
| - | - |
| **사용법** | `docker buildx` |

## 설명

BuildKit을 사용한 확장 빌드 기능입니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--builder`](#builder) |  | 구성된 빌더 인스턴스 재정의 |
| `-D, --debug` |  | 디버그 로깅 활성화 |

## 예제

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

`BUILDX_BUILDER` 환경 변수를 사용할 수도 있습니다.

### 기본 정책 활성화

Buildx의 내장 소스 정책을 활성화하려면 `BUILDX_DEFAULT_POLICY=1`을 설정합니다. 이 정책은 BuildKit 빌더 이미지와 Dockerfile 프런트엔드를 포함하여 Docker가 관리하는 이미지의 서명된 태그를 검증합니다. 태그가 없는 다이제스트 참조와 관리 대상 저장소 외부의 이미지는 변경 없이 허용됩니다. 다이제스트도 함께 포함된 태그 참조는 여전히 릴리스 식별 정보가 검증됩니다.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker buildx bake`](bake.md) | 파일에서 빌드 |
| [`docker buildx build`](build.md) | 빌드 시작 |
| [`docker buildx create`](create.md) | 새 빌더 인스턴스 생성 |
| [`docker buildx dap`](dap/index.md) | 디버그 어댑터 프로토콜 호환 디버거 시작 |
| [`docker buildx debug`](debug/index.md) | 디버거 시작 |
| [`docker buildx dial-stdio`](dial-stdio.md) | 현재 표준 입출력 스트림을 빌더 인스턴스로 프록시 |
| [`docker buildx du`](du.md) | 디스크 사용량 |
| [`docker buildx history`](history/index.md) | 빌드 레코드 작업용 명령 |
| [`docker buildx imagetools`](imagetools/index.md) | 레지스트리의 이미지 작업용 명령 |
| [`docker buildx inspect`](inspect.md) | 현재 빌더 인스턴스 검사 |
| [`docker buildx ls`](ls.md) | 빌더 인스턴스 목록 표시 |
| [`docker buildx policy`](policy/index.md) | 빌드 정책 작업용 명령 |
| [`docker buildx prune`](prune.md) | 빌드 캐시 제거 |
| [`docker buildx replay`](replay/index.md) | 출처에서 빌드 재현 |
| [`docker buildx rm`](rm.md) | 하나 이상의 빌더 인스턴스 제거 |
| [`docker buildx stop`](stop.md) | 빌더 인스턴스 중지 |
| [`docker buildx use`](use.md) | 현재 빌더 인스턴스 설정 |
| [`docker buildx version`](version.md) | buildx 버전 정보 표시 |
