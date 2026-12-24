<!-- 원문: https://docs.docker.com/build/buildkit/configure/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# BuildKit 구성하기

Buildx로 `docker-container`나 `kubernetes` 빌더를 만든다면 `docker buildx create` 명령에 [`--buildkitd-config` 플래그](https://docs.docker.com/reference/cli/docker/buildx/create/#buildkitd-config)를 전달해 사용자 지정 [BuildKit 구성](toml-configuration.md)을 적용할 수 있습니다.

## 레지스트리 미러

빌드에 사용할 레지스트리 미러를 정의할 수 있습니다. 그러면 BuildKit이 다른 호스트 이름에서 이미지를 가져오도록 리디렉션됩니다. 다음 단계는 `docker.io`(Docker Hub)의 미러를 `mirror.gcr.io`로 정의하는 예입니다.

1. 다음 내용으로 `/etc/buildkitd.toml`에 TOML을 만듭니다.

    ```toml
    debug = true
    [registry."docker.io"]
      mirrors = ["mirror.gcr.io"]
    ```

    !!! note "Note"

        `debug = true`는 BuildKit 데몬에서 디버그 요청을 켜며, 미러가 사용될 때 이를 보여 주는 메시지를 기록합니다.

2. 이 BuildKit 구성을 사용하는 `docker-container` 빌더를 만듭니다.

    ```console
    $ docker buildx create --use --bootstrap \
      --name mybuilder \
      --driver docker-container \
      --buildkitd-config /etc/buildkitd.toml
    ```

3. 이미지를 빌드합니다.

    ```bash
    docker buildx build --load . -f - <<EOF
    FROM alpine
    RUN echo "hello world"
    EOF
    ```

이제 이 빌더의 BuildKit 로그에 GCR 미러를 사용한다고 표시됩니다. 응답 메시지에 `x-goog-*` HTTP 헤더가 포함되어 있다는 사실로 알 수 있습니다.

```console
$ docker logs buildx_buildkit_mybuilder0
```

```text
...
time="2022-02-06T17:47:48Z" level=debug msg="do request" request.header.accept="application/vnd.docker.container.image.v1+json, */*" request.header.user-agent=containerd/1.5.8+unknown request.method=GET spanID=9460e5b6e64cec91 traceID=b162d3040ddf86d6614e79c66a01a577
time="2022-02-06T17:47:48Z" level=debug msg="fetch response received" response.header.accept-ranges=bytes response.header.age=1356 response.header.alt-svc="h3=\":443\"; ma=2592000,h3-29=\":443\"; ma=2592000,h3-Q050=\":443\"; ma=2592000,h3-Q046=\":443\"; ma=2592000,h3-Q043=\":443\"; ma=2592000,quic=\":443\"; ma=2592000; v=\"46,43\"" response.header.cache-control="public, max-age=3600" response.header.content-length=1469 response.header.content-type=application/octet-stream response.header.date="Sun, 06 Feb 2022 17:25:17 GMT" response.header.etag="\"774380abda8f4eae9a149e5d5d3efc83\"" response.header.expires="Sun, 06 Feb 2022 18:25:17 GMT" response.header.last-modified="Wed, 24 Nov 2021 21:07:57 GMT" response.header.server=UploadServer response.header.x-goog-generation=1637788077652182 response.header.x-goog-hash="crc32c=V3DSrg==" response.header.x-goog-hash.1="md5=d0OAq9qPTq6aFJ5dXT78gw==" response.header.x-goog-metageneration=1 response.header.x-goog-storage-class=STANDARD response.header.x-goog-stored-content-encoding=identity response.header.x-goog-stored-content-length=1469 response.header.x-guploader-uploadid=ADPycduqQipVAXc3tzXmTzKQ2gTT6CV736B2J628smtD1iDytEyiYCgvvdD8zz9BT1J1sASUq9pW_ctUyC4B-v2jvhIxnZTlKg response.status="200 OK" spanID=9460e5b6e64cec91 traceID=b162d3040ddf86d6614e79c66a01a577
time="2022-02-06T17:47:48Z" level=debug msg="fetch response received" response.header.accept-ranges=bytes response.header.age=760 response.header.alt-svc="h3=\":443\"; ma=2592000,h3-29=\":443\"; ma=2592000,h3-Q050=\":443\"; ma=2592000,h3-Q046=\":443\"; ma=2592000,h3-Q043=\":443\"; ma=2592000,quic=\":443\"; ma=2592000; v=\"46,43\"" response.header.cache-control="public, max-age=3600" response.header.content-length=1471 response.header.content-type=application/octet-stream response.header.date="Sun, 06 Feb 2022 17:35:13 GMT" response.header.etag="\"35d688bd15327daafcdb4d4395e616a8\"" response.header.expires="Sun, 06 Feb 2022 18:35:13 GMT" response.header.last-modified="Wed, 24 Nov 2021 21:07:12 GMT" response.header.server=UploadServer response.header.x-goog-generation=1637788032100793 response.header.x-goog-hash="crc32c=aWgRjA==" response.header.x-goog-hash.1="md5=NdaIvRUyfar8201DleYWqA==" response.header.x-goog-metageneration=1 response.header.x-goog-storage-class=STANDARD response.header.x-goog-stored-content-encoding=identity response.header.x-goog-stored-content-length=1471 response.header.x-guploader-uploadid=ADPycdtR-gJYwC7yHquIkJWFFG8FovDySvtmRnZBqlO3yVDanBXh_VqKYt400yhuf0XbQ3ZMB9IZV2vlcyHezn_Pu3a1SMMtiw response.status="200 OK" spanID=9460e5b6e64cec91 traceID=b162d3040ddf86d6614e79c66a01a577
time="2022-02-06T17:47:48Z" level=debug msg=fetch spanID=9460e5b6e64cec91 traceID=b162d3040ddf86d6614e79c66a01a577
time="2022-02-06T17:47:48Z" level=debug msg=fetch spanID=9460e5b6e64cec91 traceID=b162d3040ddf86d6614e79c66a01a577
time="2022-02-06T17:47:48Z" level=debug msg=fetch spanID=9460e5b6e64cec91 traceID=b162d3040ddf86d6614e79c66a01a577
time="2022-02-06T17:47:48Z" level=debug msg=fetch spanID=9460e5b6e64cec91 traceID=b162d3040ddf86d6614e79c66a01a577
time="2022-02-06T17:47:48Z" level=debug msg="do request" request.header.accept="application/vnd.docker.image.rootfs.diff.tar.gzip, */*" request.header.user-agent=containerd/1.5.8+unknown request.method=GET spanID=9460e5b6e64cec91 traceID=b162d3040ddf86d6614e79c66a01a577
time="2022-02-06T17:47:48Z" level=debug msg="fetch response received" response.header.accept-ranges=bytes response.header.age=1356 response.header.alt-svc="h3=\":443\"; ma=2592000,h3-29=\":443\"; ma=2592000,h3-Q050=\":443\"; ma=2592000,h3-Q046=\":443\"; ma=2592000,h3-Q043=\":443\"; ma=2592000,quic=\":443\"; ma=2592000; v=\"46,43\"" response.header.cache-control="public, max-age=3600" response.header.content-length=2818413 response.header.content-type=application/octet-stream response.header.date="Sun, 06 Feb 2022 17:25:17 GMT" response.header.etag="\"1d55e7be5a77c4a908ad11bc33ebea1c\"" response.header.expires="Sun, 06 Feb 2022 18:25:17 GMT" response.header.last-modified="Wed, 24 Nov 2021 21:07:06 GMT" response.header.server=UploadServer response.header.x-goog-generation=1637788026431708 response.header.x-goog-hash="crc32c=ZojF+g==" response.header.x-goog-hash.1="md5=HVXnvlp3xKkIrRG8M+vqHA==" response.header.x-goog-metageneration=1 response.header.x-goog-storage-class=STANDARD response.header.x-goog-stored-content-encoding=identity response.header.x-goog-stored-content-length=2818413 response.header.x-guploader-uploadid=ADPycdsebqxiTBJqZ0bv9zBigjFxgQydD2ESZSkKchpE0ILlN9Ibko3C5r4fJTJ4UR9ddp-UBd-2v_4eRpZ8Yo2llW_j4k8WhQ response.status="200 OK" spanID=9460e5b6e64cec91 traceID=b162d3040ddf86d6614e79c66a01a577
...
```

## 레지스트리 인증서 설정하기

BuildKit 구성에 레지스트리 인증서를 지정하면 데몬이 파일을 컨테이너의 `/etc/buildkit/certs` 아래로 복사합니다. 다음 단계는 BuildKit 구성에 자체 서명된 레지스트리 인증서를 추가하는 방법을 보여 줍니다.

1. `/etc/buildkitd.toml`에 다음 구성을 추가합니다.

    ```toml
    # /etc/buildkitd.toml
    debug = true
    [registry."myregistry.com"]
      ca=["/etc/certs/myregistry.pem"]
      [[registry."myregistry.com".keypair]]
        key="/etc/certs/myregistry_key.pem"
        cert="/etc/certs/myregistry_cert.pem"
    ```

    지정한 위치(`/etc/certs`)의 인증서를 사용해 `myregistry.com` 레지스트리로 이미지를 푸시하도록 빌더에 지시합니다.

2. 이 구성을 사용하는 `docker-container` 빌더를 만듭니다.

    ```console
    $ docker buildx create --use --bootstrap \
      --name mybuilder \
      --driver docker-container \
      --buildkitd-config /etc/buildkitd.toml
    ```

3. 빌더의 구성 파일(`/etc/buildkit/buildkitd.toml`)을 검사합니다. 인증서 구성이 이제 빌더에 구성되어 있음을 보여 줍니다.

    ```console
    $ docker exec -it buildx_buildkit_mybuilder0 cat /etc/buildkit/buildkitd.toml
    ```

    ```toml
    debug = true

    [registry]

      [registry."myregistry.com"]
        ca = ["/etc/buildkit/certs/myregistry.com/myregistry.pem"]

        [[registry."myregistry.com".keypair]]
          cert = "/etc/buildkit/certs/myregistry.com/myregistry_cert.pem"
          key = "/etc/buildkit/certs/myregistry.com/myregistry_key.pem"
    ```

4. 인증서가 컨테이너 안에 있는지 확인합니다.

    ```console
    $ docker exec -it buildx_buildkit_mybuilder0 ls /etc/buildkit/certs/myregistry.com/
    myregistry.pem    myregistry_cert.pem   myregistry_key.pem
    ```

이제 이 빌더를 사용해 레지스트리로 푸시할 수 있으며, 빌더는 인증서를 사용해 인증합니다.

```console
$ docker buildx build --push --tag myregistry.com/myimage:latest .
```

## CNI 네트워킹

빌더의 CNI 네트워킹은 동시 빌드 중의 네트워크 포트 경합을 처리하는 데 유용할 수 있습니다.

### 브리지 네트워킹

BuildKit 이미지는 번들된 최소한의 CNI 플러그인을 사용하는 내장 브리지 네트워크 제공자와 함께 제공되므로, 사용자 지정 이미지를 빌드하거나 자체 CNI 구성을 제공할 필요가 없습니다. 사용하려면 빌더를 만들 때 워커 네트워크 모드를 `bridge`로 설정합니다.

```console
$ docker buildx create --use --bootstrap \
  --name mybuilder \
  --driver docker-container \
  --buildkitd-flags "--oci-worker-net=bridge"
```

BuildKit은 기본 서브넷이 `10.10.0.0/16`인 `buildkit0` 브리지를 만들고, 데몬이 종료되면 브리지를 자동으로 정리합니다.

### 사용자 지정 CNI 구성

네트워킹을 더 세밀하게 제어하려면 자체 CNI 구성과 플러그인으로 사용자 지정 BuildKit 이미지를 빌드합니다.

다음 Dockerfile 예는 CNI를 지원하는 사용자 지정 BuildKit 이미지를 보여 줍니다. BuildKit의 [통합 테스트용 CNI 구성](https://github.com/moby/buildkit/blob/master/hack/fixtures/cni.json)을 예로 사용합니다. 자체 CNI 구성을 자유롭게 포함하세요.

```dockerfile
# syntax=docker/dockerfile:1

ARG BUILDKIT_VERSION=v0.32.0
ARG CNI_VERSION=v1.0.1

FROM --platform=$BUILDPLATFORM alpine AS cni-plugins
RUN apk add --no-cache curl
ARG CNI_VERSION
ARG TARGETOS
ARG TARGETARCH
WORKDIR /opt/cni/bin
RUN curl -Ls https://github.com/containernetworking/plugins/releases/download/$CNI_VERSION/cni-plugins-$TARGETOS-$TARGETARCH-$CNI_VERSION.tgz | tar xzv

FROM moby/buildkit:${BUILDKIT_VERSION}
ARG BUILDKIT_VERSION
RUN apk add --no-cache iptables
COPY --from=cni-plugins /opt/cni/bin /opt/cni/bin
ADD https://raw.githubusercontent.com/moby/buildkit/${BUILDKIT_VERSION}/hack/fixtures/cni.json /etc/buildkit/cni.json
```

이제 이 이미지를 빌드하고 [`--driver-opt image` 옵션](https://docs.docker.com/reference/cli/docker/buildx/create/#driver-opt)을 사용해 빌더 인스턴스를 만들 수 있습니다.

```console
$ docker buildx build --tag buildkit-cni:local --load .
$ docker buildx create --use --bootstrap \
  --name mybuilder \
  --driver docker-container \
  --driver-opt "image=buildkit-cni:local" \
  --buildkitd-flags "--oci-worker-net=cni"
```

## 프록시 네트워킹

Linux 빌드 단계를 BuildKit이 관리하는 HTTP(S) 프록시를 통해 라우팅할 수 있습니다. 프록시는 요청을 소스 정책과 대조해 확인하고 다운로드한 의존성을 출처 증명에 기록할 수 있습니다. `RUN --network=none`은 계속 오프라인으로 유지됩니다.

설정 안내, 애플리케이션 요구 사항, 정책 예는 [빌드 단계에서 URL 차단하기](../policies/usage.md#block-urls-in-build-steps)를 참고하세요.

## 자원 제한

### 최대 병렬 처리

[`--buildkitd-config` 플래그](https://docs.docker.com/reference/cli/docker/buildx/create/#buildkitd-config)로 빌더를 만들 때 [BuildKit 구성](toml-configuration.md)을 사용해 BuildKit 솔버의 병렬 처리를 제한할 수 있으며, 이는 저전력 머신에 특히 유용합니다.

```toml
# /etc/buildkitd.toml
[worker.oci]
  max-parallelism = 4
```

이제 이 BuildKit 구성을 사용해 병렬 처리를 제한하는 [`docker-container` 빌더를 만들](../builders/drivers/docker-container.md) 수 있습니다.

```console
$ docker buildx create --use \
  --name mybuilder \
  --driver docker-container \
  --buildkitd-config /etc/buildkitd.toml
```

### TCP 연결 제한

TCP 연결은 이미지 풀과 푸시를 위해 레지스트리당 동시 연결 4개로 제한되며, 메타데이터 요청 전용 연결 하나가 추가됩니다. 이 연결 제한은 이미지를 가져오는 동안 빌드가 멈추는 것을 막습니다. 메타데이터 전용 연결은 전체 빌드 시간을 줄이는 데 도움이 됩니다.

추가 정보: [moby/buildkit#2259](https://github.com/moby/buildkit/pull/2259)
