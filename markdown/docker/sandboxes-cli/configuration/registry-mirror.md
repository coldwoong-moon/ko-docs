<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/registry-mirror/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레지스트리 미러 구성하기

이 페이지에서는 로컬 샌드박스를 설명합니다. 클라우드의 동작과 제한 사항은 [로컬 샌드박스와 클라우드 샌드박스 비교](../../sandboxes/local-and-cloud.md)를 참고하세요.

레지스트리 미러는 샌드박스 템플릿, OCI 키트, 호스트 Docker로 빌드하는 로컬 소스 키트에 대한 Docker Hub 풀을 조직의 레지스트리 인프라를 통해 라우팅합니다. 미러가 Docker Engine의 요구 사항을 충족하면 샌드박스 내부의 Docker도 이를 사용합니다.

## 미러 구성하기

[`platform.images.registryMirror`](settings.md#platformimagesregistrymirror)를 미러 호스트로 설정합니다. 필요하면 포트를 포함하되 URL 스킴은 생략합니다.

```console
$ sbx settings set platform.images.registryMirror registry.example.com
```

미러링된 Docker Hub 콘텐츠를 저장소 경로 아래에 저장하는 레지스트리의 경우 경로 접두사를 포함할 수 있습니다.

```console
$ sbx settings set platform.images.registryMirror registry.example.com/docker-remote
```

Docker Sandboxes는 Docker Hub로 해석되는 이미지 참조를 리디렉션하고 저장소 경로, 태그, 다이제스트를 보존합니다. 다른 레지스트리를 명시적으로 지정한 참조는 변경되지 않습니다.

### 호스트 측 풀의 전송과 자격 증명

Docker Sandboxes는 템플릿 풀과 OCI 키트 로드를 위해 호스트에서 미러에 직접 연결합니다. 루프백이 아닌 미러는 호스트가 신뢰하는 인증서로 HTTPS를 제공해야 합니다. 미러에 인증이 필요하면 `sbx secret set --registry`를 사용하여 미러 호스트의 자격 증명을 저장하세요. [레지스트리 자격 증명 저장하기](credentials/registry-access.md#store-registry-credentials)를 참고하세요.

`localhost`나 루프백 IP 주소의 미러에서는 템플릿 풀이 인증서 검증을 건너뛰거나 평문 HTTP를 사용할 수 있습니다. `sbx kit pull`을 포함한 OCI 키트 로드에는 모든 미러에서 신뢰할 수 있는 HTTPS가 필요합니다. 공유 호스트에서는 신뢰할 수 있는 인증서가 있고 루프백이 아닌 HTTPS 미러를 사용하세요. 루프백 포트를 차지한 다른 로컬 사용자가 저장된 레지스트리 자격 증명을 받고 자신의 이미지를 제공할 수 있습니다.

## 로컬 소스 키트 빌드의 풀 미러링하기

Docker Sandboxes가 호스트 Docker를 사용하여 로컬 v3 소스 키트를 빌드할 때는 Docker Hub 키트 프런트엔드와 빌드 전에 식별할 수 있는 Docker Hub 이미지의 풀을 리디렉션합니다. 여기에는 빌드가 사용하는 스테이지에서 `FROM` 명령의 기본 이미지와 `COPY --from` 또는 `RUN --mount`의 `from=` 옵션이 참조하는 이미지가 포함됩니다. 플랫폼 인수에 따라 달라지는 이미지 이름이나 `ONBUILD` 명령이 풀하는 이미지처럼 리디렉션할 수 없는 Docker Hub 풀에 대해서는 빌드가 경고를 표시합니다.

미러에 인증이 필요하면 호스트에서 `docker login <MIRROR_HOST>`를 실행하세요. Buildx는 이러한 풀에 필요한 자격 증명을 호스트의 Docker 구성에서 가져옵니다. `sbx secret set --registry`는 템플릿 풀과 키트 로드에 사용할 자격 증명을 제공합니다.

기본적으로 `docker`가 호스트의 `PATH`에 없으면 Docker Sandboxes는 빌더 샌드박스에서 키트를 빌드합니다. 이 경우 Docker Engine이 [샌드박스 내부 Docker 풀에 대한 규칙](#mirror-docker-pulls-inside-the-sandbox)에 따라 프런트엔드와 이미지 풀을 처리합니다.

## 샌드박스 내부의 Docker 풀 미러링하기

설정에 경로 접두사 없이 호스트를 지정하면 Docker Sandboxes는 샌드박스 내부의 Docker Engine에 미러를 구성합니다. 루프백 주소와 `0.0.0.0` 및 `::` 같은 지정되지 않은 주소는 건너뜁니다. Docker Engine은 구성된 미러를 먼저 시도하고 Docker Hub로 대체할 수 있습니다.

| 미러 설정                              | 템플릿 및 OCI 키트 풀      | 샌드박스 내부의 Docker 풀       |
| -------------------------------------- | -------------------------- | ------------------------------- |
| `registry.example.com`                 | 미러링됨                   | 미러 구성됨                     |
| `registry.example.com:5000`            | 미러링됨                   | 미러 구성됨                     |
| `registry.example.com/docker-remote`   | 미러링됨                   | 미러링되지 않음                 |
| `localhost:5000` 또는 `127.0.0.1`      | 미러링됨                   | 미러링되지 않음                 |


루프백 주소는 샌드박스의 네트워크 네임스페이스 내부에서 샌드박스 자체를 가리키므로 Docker Sandboxes는 이를 샌드박스의 Docker Engine 구성에 추가하지 않습니다. Docker Engine은 미러 URL 경로를 이미지 저장소 접두사와 다르게 해석하므로 경로 접두사가 있는 경우도 제외됩니다.

Docker Engine은 HTTPS로 미러에 연결하므로 샌드박스가 미러에서 제시하는 인증서를 신뢰해야 합니다. 내부 인증 기관을 사용하는 미러의 경우 CA를 샌드박스의 시스템 신뢰 저장소에 추가하세요. [키트 결합 후 설정 실행하기](../../sandboxes/kits/author/patterns.md#run-setup-after-combining-kits)를 참고하세요.

샌드박스에서 풀할 때 미러에 인증이 필요하면 `sbx secret set --sandbox SANDBOX --registry HOST`를 사용하여 한 샌드박스의 자격 증명을 저장합니다. 모든 새 샌드박스에서 자격 증명을 사용할 수 있게 하려면 샌드박스를 생성하기 전에 `--sandbox SANDBOX` 대신 `--all-sandboxes`를 사용합니다. 미러가 포트를 사용하면 `HOST`에 포트를 포함합니다. 아웃바운드 프록시가 HTTPS를 통해 이러한 자격 증명을 주입합니다. [레지스트리 자격 증명 범위](credentials/registry-access.md)를 참고하세요.

템플릿 풀과 키트 풀은 변경된 설정을 즉시 사용합니다. 기존 샌드박스는 생성될 때의 Docker Engine 미러 구성을 유지합니다. 변경된 미러를 샌드박스 내부의 Docker에 적용하려면 샌드박스를 다시 생성하세요.

## 미러 비활성화하기

미러링을 비활성화하려면 설정을 해제합니다.

```console
$ sbx settings unset platform.images.registryMirror
```

설정 값을 비워 두어도 미러링이 비활성화됩니다. 기존 샌드박스의 Docker Engine 구성에서 미러를 제거하려면 샌드박스를 다시 생성하세요.
