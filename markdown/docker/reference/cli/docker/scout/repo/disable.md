<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/repo/disable/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout repo disable

| 설명 | Docker Scout 비활성화 |
| - | - |
| **사용법** | `docker scout repo disable [REPOSITORY]` |

## 설명

docker scout repo disable 명령은 저장소에서 Docker Scout를 비활성화합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--all` |  | 조직의 모든 저장소 비활성화. --filter와 함께 사용할 수 없음 |
| `--filter` |  | 이름으로 저장소를 필터링할 정규 표현식 |
| `--integration` |  | 이미지를 활성화하는 데 사용할 통합의 이름 |
| `--org` |  | Docker 조직의 네임스페이스 |
| `--registry` |  | 컨테이너 레지스트리 |

## 예제

### 특정 저장소 비활성화하기

```console
$ docker scout repo disable my/repository
```

### 조직의 모든 저장소 비활성화하기

```console
$ docker scout repo disable --all
```

### 필터를 기준으로 일부 저장소 비활성화하기

```console
$ docker scout repo disable --filter namespace/backend
```

### 특정 레지스트리의 저장소 비활성화하기

```console
$ docker scout repo disable my/repository --registry 123456.dkr.ecr.us-east-1.amazonaws.com
```
