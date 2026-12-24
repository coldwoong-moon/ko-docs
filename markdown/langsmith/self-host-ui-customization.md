<!-- 원문: https://docs.langchain.com/langsmith/self-host-ui-customization | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# UI 사용자 지정하기

셀프 호스팅 LangSmith 배포를 사용자 지정합니다.

셀프 호스팅 LangSmith 배포에서는 UI를 일부 사용자 지정할 수 있습니다.

## 사용자 지정 로고 설정하기

셀프 호스팅 배포에서는 LangSmith 로고를 자체 로고로 바꿀 수 있습니다. 로고는 탐색 사이드바와 오류 화면에서 LangSmith 워드마크 옆에 나타납니다.

Helm 값에 `config.customLogo`를 설정하세요.

```yaml title="Helm"
config:
  customLogo:
    enabled: true
    logoUrl: "https://example.com/logo.svg"
```

`logoUrl`은 PNG, JPG 또는 SVG를 받습니다. 데이터 URI는 거부됩니다.

### 라이트 모드와 다크 모드에 서로 다른 로고 사용하기

```yaml title="Helm"
config:
  customLogo:
    enabled: true
    lightModeLogoUrl: "https://example.com/logo-dark-text.svg"
    darkModeLogoUrl: "https://example.com/logo-white-text.svg"
```

각 이름은 로고가 나타나는 색 구성표를 가리킵니다. 하나의 값만 설정하면 LangSmith는 두 구성표 모두에 그 값을 사용합니다. Helm 차트 버전 0.17.0 이상이 필요합니다.

### 파일로 로고 제공하기

각 로고 값은 `/logos/acme.svg` 같은 루트 기준 경로도 받습니다. 브라우저가 외부 호스트에 접근할 수 없을 때 경로를 사용하세요. LangSmith는 자체 오리진에서 이 경로를 요청하므로 파일이 프런트엔드 컨테이너 안에 있어야 합니다.

로고 파일을 마운트하려면 다음과 같이 하세요.

1. 이미지를 ConfigMap에 저장합니다. 파일 이름이 URL의 마지막 세그먼트가 됩니다.

    ```bash
    kubectl create configmap langsmith-custom-logo \
      --from-file=acme.svg=./your-logo.svg \
      -n <your-namespace>
    ```

2. ConfigMap을 프런트엔드 파드에 마운트하고 `logoUrl`이 해당 경로를 가리키게 합니다.

    ```yaml title="Helm"
    config:
      customLogo:
        enabled: true
        logoUrl: "/logos/acme.svg"

    frontend:
      deployment:
        volumes:
          - name: custom-logo
            configMap:
              name: langsmith-custom-logo
        volumeMounts:
          - name: custom-logo
            mountPath: /usr/share/nginx/html/build/logos
            readOnly: true
    ```

3. 릴리스를 업그레이드한 다음 파일이 제공되는지 확인합니다.

    ```bash
    curl -sI https://<your-langsmith-host>/logos/acme.svg
    ```

    `content-type`이 `image/svg+xml`이면 로고가 제대로 적용된 것입니다. 파일이 없으면 404가 아니라 애플리케이션의 HTML과 함께 HTTP 200이 반환되므로, 상태 코드가 아니라 콘텐츠 유형을 확인하세요.

!!! note

    값에 이미 `frontend.deployment.volumes`나 `frontend.deployment.volumeMounts`가 설정되어 있으면 그 목록에 추가하세요. 목록을 교체하면 다른 설정이 의존하는 마운트가 제거됩니다.

LangSmith를 기본 경로 아래에서 제공할 때는 `/<base-path>/logos/acme.svg`처럼 값에 기본 경로를 포함하세요. Helm 값의 전체 목록은 [환경 변수](self-host-environment-variables.md)를 참고하세요.

## 사용자 지정 오류 지원 메시지 설정하기

기본적으로 LangSmith의 오류 메시지는 사용자를 [지원 포털](https://support.langchain.com)로 안내합니다. 이를 자체 지원 연락처 정보로 바꿀 수 있습니다.

설정하면 UI 전체의 모든 오류 및 지원 메시지에 기본 LangChain 지원 이메일 대신 사용자 지정 텍스트가 표시됩니다.

!!! note

    사용자 지정 메시지는 **일반 텍스트**로만 렌더링됩니다. HTML 태그는 해석되지 않고 글자 그대로 표시됩니다.

```yaml title="Helm"
config:
  customErrorSupportMessage: "For help, contact your internal IT team at helpdesk@example.com"
```

기본 동작으로 되돌리려면 설정을 제거하거나 빈 문자열로 설정하세요.
