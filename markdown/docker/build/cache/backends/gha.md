<!-- 원문: https://docs.docker.com/build/cache/backends/gha/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Actions 캐시

**제공 상태:** 실험적

GitHub Actions 캐시는 [GitHub가 제공하는 Actions 캐시](https://github.com/actions/cache)나 GitHub Actions 캐시 프로토콜을 지원하는 다른 캐시 서비스를 활용합니다. 사용 사례가 [GitHub가 설정한 크기와 사용량 제한](https://docs.github.com/en/actions/using-workflows/caching-dependencies-to-speed-up-workflows#usage-limits-and-eviction-policy)에 맞는다면 GitHub Actions 워크플로 안에서 사용하기에 권장하는 캐시입니다.

이 캐시 스토리지 백엔드는 [containerd 이미지 저장소](https://docs.docker.com/desktop/features/containerd/)가 활성화된 경우에만 기본 `docker` 드라이버에서 동작합니다. containerd 이미지 저장소가 활성화되어 있지 않으면 다른 드라이버를 사용하세요. 자세한 내용은 [빌드 드라이버](../../builders/drivers/index.md)를 참고하세요.

## 개요

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=gha[,parameters...] \
  --cache-from type=gha[,parameters...] .
```

다음 표는 `--cache-to`와 `--cache-from`에 전달할 수 있는 CSV 매개변수를 설명합니다.

| 이름           | 옵션                    | 유형        | 기본값                                         | 설명                                                                 |
|----------------|-------------------------|-------------|------------------------------------------------|----------------------------------------------------------------------|
| `url`          | `cache-to`,`cache-from` | String      | `$ACTIONS_CACHE_URL` 또는 `$ACTIONS_RESULTS_URL` | 캐시 서버 URL입니다. [인증][1]과 [버전][4]을 참고하세요. |
| `url_v2`       | `cache-to`,`cache-from` | String      | `$ACTIONS_RESULTS_URL`                         | 캐시 v2 서버 URL입니다. [인증][1]을 참고하세요. |
| `token`        | `cache-to`,`cache-from` | String      | `$ACTIONS_RUNTIME_TOKEN`                       | 액세스 토큰입니다. [인증][1]을 참고하세요. |
| `scope`        | `cache-to`,`cache-from` | String      | `buildkit`                                     | 캐시 객체가 속한 범위입니다. [범위][2]를 참고하세요. |
| `mode`         | `cache-to`              | `min`,`max` | `min`                                          | 내보낼 캐시 레이어입니다. [캐시 모드][3]를 참고하세요. |
| `ignore-error` | `cache-to`              | Boolean     | `false`                                        | 캐시 내보내기 실패로 인한 오류를 무시합니다. |
| `timeout`      | `cache-to`,`cache-from` | String      | `10m`                                          | 캐시 가져오기나 내보내기가 타임아웃되기까지의 최대 시간입니다. |
| `repository`   | `cache-to`              | String      |                                                | 캐시 스토리지로 사용하는 GitHub 저장소입니다. |
| `ghtoken`      | `cache-to`              | String      |                                                | GitHub API에 접근하는 데 필요한 GitHub 토큰입니다. |
| `version`      | `cache-to`,`cache-from` | String      | 캐시 서버 URL에서 추론됨                       | GitHub Actions 캐시 버전을 선택합니다. [버전][4]을 참고하세요. |

[1]: #authentication
[2]: #scope
[3]: index.md#cache-mode
[4]: #version

## 인증

`url`, `url_v2`, `token` 매개변수를 지정하지 않으면 `gha` 캐시 백엔드는 환경 변수를 대신 사용합니다. 인라인 단계에서 `docker buildx` 명령을 수동으로 호출한다면 변수를 수동으로 노출해야 합니다. 변수를 노출하는 도우미로 [`crazy-max/ghaction-github-runtime`](https://github.com/crazy-max/ghaction-github-runtime) GitHub Action을 사용하는 것을 고려하세요.

## 범위

범위는 캐시 객체를 식별하는 데 사용하는 키입니다. 기본적으로 `buildkit`으로 설정됩니다. 여러 이미지를 빌드하면 각 빌드가 이전 빌드의 캐시를 덮어써 마지막 캐시만 남습니다.

여러 빌드의 캐시를 보존하려면 이 범위 속성에 특정 이름을 지정할 수 있습니다. 다음 예에서는 각 이미지가 자체 캐시를 갖도록 캐시를 이미지 이름으로 설정합니다.

```console
$ docker buildx build --push -t <registry>/<image> \
  --cache-to type=gha,url=...,token=...,scope=image \
  --cache-from type=gha,url=...,token=...,scope=image .
$ docker buildx build --push -t <registry>/<image2> \
  --cache-to type=gha,url=...,token=...,scope=image2 \
  --cache-from type=gha,url=...,token=...,scope=image2 .
```

GitHub의 [캐시 접근 제한](https://docs.github.com/en/actions/advanced-guides/caching-dependencies-to-speed-up-workflows#restrictions-for-accessing-a-cache)은 여전히 적용됩니다. 워크플로는 현재 브랜치, 기본 브랜치(base branch), 디폴트 브랜치의 캐시에만 접근할 수 있습니다.

캐시 쓰기는 워크플로의 캐시 접근 권한에도 좌우됩니다. 일부 이벤트는 디폴트 브랜치 컨텍스트에서 읽기 전용 접근 권한을 받습니다. 영향을 받는 트리거와 캐시 가져오기 및 내보내기를 구성하는 방법은 [캐시 쓰기 제한](../../ci/github-actions/cache.md#cache-write-restrictions)을 참고하세요.

## 버전

`version`을 명시적으로 설정하면 BuildKit은 그 버전을 사용합니다. 그렇지 않으면 캐시 서버 URL에서 버전을 선택합니다.

- `url_v2`를 설정하면 v2가 선택됩니다.
- 그렇지 않으면 v2 캐시 서비스(`results-receiver.actions.githubusercontent.com`)를 가리키는 `url`은 v2를 선택하고, 다른 모든 `url`은 v1을 선택합니다.

워크플로 안에서 Buildx는 지정하지 않은 URL 매개변수를 환경에서 채웁니다. `version=2`를 전달하거나, `version`을 생략하고 `$ACTIONS_CACHE_SERVICE_V2`가 `1`이나 `true` 같은 참 값을 가지면 `$ACTIONS_RESULTS_URL`에서 `url_v2`를 설정합니다. `url`은 `$ACTIONS_CACHE_URL`에서 설정하며, `$ACTIONS_CACHE_URL`이 설정되어 있지 않으면 `$ACTIONS_RESULTS_URL`을 대신 사용합니다.

빌드에는 하나의 URL만 적용됩니다. v2에서 BuildKit은 `url_v2`를 사용하고, `url_v2`가 설정되어 있지 않으면 `url`을 대신 사용합니다. v1에서는 `url`을 사용합니다.

### `docker/build-push-action` 사용하기

[`docker/build-push-action`](https://github.com/docker/build-push-action)을 사용하면 `url`과 `token` 매개변수가 자동으로 채워집니다. 수동으로 지정하거나 추가 우회 방법을 포함할 필요가 없습니다.

예를 들면 다음과 같습니다.

```yaml
- name: Build and push
  uses: docker/build-push-action@v7
  with:
    context: .
    push: true
    tags: "<registry>/<image>:latest"
    cache-from: type=gha
    cache-to: type=gha,mode=max
```

## GitHub Actions 캐시 API 스로틀링 피하기

GitHub의 [사용량 제한과 제거 정책](https://docs.github.com/en/actions/using-workflows/caching-dependencies-to-speed-up-workflows#usage-limits-and-eviction-policy)에 따라 오래된 캐시 항목은 일정 기간이 지나면 제거됩니다. 기본적으로 `gha` 캐시 백엔드는 GitHub Actions 캐시 API를 사용해 캐시 항목의 상태를 확인합니다.

짧은 시간에 너무 많은 요청을 하면 GitHub Actions 캐시 API에 속도 제한이 적용됩니다. `gha` 캐시 백엔드를 사용하는 빌드 중의 캐시 조회로 인해 이런 일이 발생할 수 있습니다.

```text
#31 exporting to GitHub Actions Cache
#31 preparing build cache for export
#31 preparing build cache for export 600.3s done
#31 ERROR: maximum timeout reached
------
 > exporting to GitHub Actions Cache:
------
ERROR: failed to solve: maximum timeout reached
make: *** [Makefile:35: release] Error 1
Error: Process completed with exit code 2.
```

이 문제를 완화하려면 BuildKit에 GitHub 토큰을 제공할 수 있습니다. 그러면 BuildKit이 캐시 키를 확인하는 데 표준 GitHub API를 활용할 수 있어 캐시 API에 대한 요청 수가 줄어듭니다.

GitHub 토큰을 제공하려면 `ghtoken` 매개변수를 사용하고, 캐시 스토리지로 사용할 저장소를 지정하는 `repository` 매개변수를 사용합니다. `ghtoken` 매개변수는 GitHub Actions 캐시 API에 접근하는 데 필요한 `repo` 범위의 GitHub 토큰입니다.

`docker/build-push-action` 액션으로 빌드하면 `ghtoken` 매개변수가 자동으로 `secrets.GITHUB_TOKEN`의 값으로 설정됩니다. 다음 예와 같이 `github-token` 입력을 사용해 `ghtoken` 매개변수를 수동으로 설정할 수도 있습니다.

```yaml
- name: Build and push
  uses: docker/build-push-action@v7
  with:
    context: .
    push: true
    tags: "<registry>/<image>:latest"
    cache-from: type=gha
    cache-to: type=gha,mode=max
    github-token: ${{ secrets.MY_CUSTOM_TOKEN }}
```

## 더 읽을거리

캐싱에 대한 소개는 [Docker 빌드 캐시](../index.md)를 참고하세요.

`gha` 캐시 백엔드에 대한 자세한 내용은 [BuildKit README](https://github.com/moby/buildkit#github-actions-cache-experimental)를 참고하세요.

Docker에서 GitHub Actions를 사용하는 방법에 대한 자세한 내용은 [GitHub Actions 소개](../../ci/github-actions/index.md)를 참고하세요.
