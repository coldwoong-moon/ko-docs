<!-- 원문: https://docs.docker.com/reference/cli/docker/container/export/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container export

| 설명 | 컨테이너의 파일 시스템을 tar 아카이브로 내보내기 |
| - | - |
| **사용법** | `docker container export [OPTIONS] CONTAINER` |
| **별칭** | `docker export` |

## 설명

`docker export` 명령은 컨테이너와 연결된 볼륨의 내용을 내보내지 않습니다. 볼륨이 컨테이너의 기존 디렉터리 위에 마운트되어 있으면 `docker export`는 볼륨의 내용이 아니라 그 아래 디렉터리의 내용을 내보냅니다.

볼륨의 데이터를 내보내는 예제는 사용자 가이드의 [데이터 볼륨 백업, 복원 또는 마이그레이션](../../../../engine/storage/volumes.md#back-up-restore-or-migrate-data-volumes)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-o, --output` |  | STDOUT 대신 파일에 쓰기 |

## 예제

다음 명령들은 같은 결과를 생성합니다.

```console
$ docker export red_panda > latest.tar
```

```console
$ docker export --output="latest.tar" red_panda
```
