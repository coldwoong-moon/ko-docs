<!-- 원문: https://docs.docker.com/reference/cli/docker/plugin/push/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker plugin push

| 설명 | 플러그인을 레지스트리에 푸시 |
| - | - |
| **사용법** | `docker plugin push [OPTIONS] PLUGIN[:TAG]` |

## 설명

`docker plugin create`로 플러그인을 생성하고 배포할 준비가 되면 `docker plugin push`를 사용해 이미지를 Docker Hub나 자체 호스팅 레지스트리에 공유합니다.

레지스트리 자격 증명은 [docker login](../login.md)으로 관리합니다.

## 예제

다음 예시는 샘플 `user/plugin`을 푸시하는 방법을 보여 줍니다.

```console
$ docker plugin ls

ID             NAME                    DESCRIPTION                  ENABLED
69553ca1d456   user/plugin:latest      A sample plugin for Docker   false

$ docker plugin push user/plugin
```
