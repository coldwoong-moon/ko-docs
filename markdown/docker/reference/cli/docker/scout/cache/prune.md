<!-- 원문: https://docs.docker.com/reference/cli/docker/scout/cache/prune/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker scout cache prune

| 설명 | 임시 데이터 또는 캐시된 데이터 제거 |
| - | - |
| **사용법** | `docker scout cache prune` |

## 설명

`docker scout cache prune` 명령은 임시 데이터와 SBOM 캐시를 제거합니다.

기본적으로 `docker scout cache prune`은 임시 데이터만 삭제합니다. 임시 데이터를 삭제하고 SBOM 캐시도 비우려면 `--sboms` 플래그를 사용합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-f, --force` |  | 확인 메시지를 표시하지 않음 |
| `--sboms` |  | 캐시된 SBOM 정리 |

## 예제

### 임시 데이터 삭제하기

```console
$ docker scout cache prune
? Are you sure to delete all temporary data? Yes
    ✓ temporary data deleted
```

### 임시 데이터와 캐시 데이터 삭제하기

```console
$ docker scout cache prune --sboms
? Are you sure to delete all temporary data and all cached SBOMs? Yes
    ✓ temporary data deleted
    ✓ cached SBOMs deleted
```
