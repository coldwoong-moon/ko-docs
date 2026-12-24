<!-- 원문: https://docs.docker.com/reference/cli/docker/container/wait/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker container wait

| 설명 | 하나 이상의 컨테이너가 중지될 때까지 대기한 뒤 종료 코드 출력 |
| - | - |
| **사용법** | `docker container wait CONTAINER [CONTAINER...]` |
| **별칭** | `docker wait` |

## 설명

하나 이상의 컨테이너가 중지될 때까지 대기한 뒤 종료 코드를 출력합니다.

## 예제

백그라운드에서 컨테이너를 시작합니다.

```console
$ docker run -dit --name=my_container ubuntu bash
```

`docker wait`를 실행합니다. 이 명령은 컨테이너가 종료될 때까지 대기합니다.

```console
$ docker wait my_container
```

다른 터미널에서 첫 번째 컨테이너를 중지합니다. 위의 `docker wait` 명령이 종료 코드를 반환합니다.

```console
$ docker stop my_container
```

다음은 위와 같은 `docker wait` 명령이지만, 이제 `0`을 반환하며 종료됩니다.

```console
$ docker wait my_container

0
```
