<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/installation/helm/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Helm 차트를 사용하여 Grafana 배포하기

이 주제에는 Helm 차트를 사용하여 Kubernetes에 Grafana를 설치하고 실행하는 방법이 포함되어 있습니다.

[Helm](https://helm.sh/)은 Kubernetes 애플리케이션을 관리하는 데 사용되는 오픈 소스 명령줄 도구입니다. [CNCF Landscape](https://www.cncf.io/projects/helm/)의 졸업 프로젝트입니다.

!!! note

    Grafana 오픈 소스 커뮤니티는 Kubernetes에서 Grafana를 실행하기 위한 Helm 차트를 제공합니다. 코드는 어떠한 보증도 없이 제공된다는 점에 유의하세요. 문제가 발생하면 [커뮤니티가 유지 관리하는 GitHub 저장소](https://github.com/grafana-community/helm-charts)에 보고할 수 있습니다.

Helm 차트를 사용하여 Grafana를 설치하는 방법에 대해 더 알아보려면 이 동영상을 시청하세요. [동영상](https://www.youtube.com/watch?v=sgYrEleW24E)

## 시작하기 전에

Helm을 사용하여 Grafana를 설치하려면 다음을 완료했는지 확인하세요.

- 컴퓨터에 Kubernetes 서버를 설치합니다. Kubernetes 설치에 대한 정보는 [Kubernetes 설치하기](https://kubernetes.io/docs/setup/)를 참고하세요.
- Helm의 최신 안정 버전을 설치합니다. Helm 설치에 대한 정보는 [Helm 설치하기](https://helm.sh/docs/intro/install/)를 참고하세요.

## Helm을 사용하여 Grafana 설치하기

Helm을 사용하여 Grafana를 설치할 때 다음 작업을 완료합니다.

1. Grafana Helm 저장소를 설정합니다. 이 저장소는 Grafana를 설치할 공간을 제공합니다.

1. Helm을 사용하여 Grafana를 배포합니다. 그러면 Grafana가 네임스페이스에 설치됩니다.

1. Grafana에 접근합니다. Grafana에 로그인하는 단계를 제공합니다.

### Grafana Helm 저장소 설정하기

컴퓨터에 올바른 Grafana Helm 차트를 다운로드하도록 Grafana Helm 저장소를 설정하려면 다음 단계를 완료하세요.

1. Grafana 저장소를 추가하려면 다음 명령 구문을 사용합니다.

    `helm repo add <DESIRED-NAME> <HELM-REPO-URL>`

    다음 예제는 `grafana` Helm 저장소를 추가합니다.

    ```bash
    helm repo add grafana-community https://grafana-community.github.io/helm-charts
    ```

1. 다음 명령을 실행하여 저장소가 추가되었는지 확인합니다.

    ```bash
    helm repo list
    ```

    저장소를 추가하면 다음과 비슷한 출력이 표시되어야 합니다.

    ```bash
    NAME              URL
    grafana-community https://grafana-community.github.io/helm-charts
    ```

1. 다음 명령을 실행하여 저장소를 업데이트하고 최신 Grafana Helm 차트를 다운로드합니다.

    ```bash
    helm repo update
    ```

### Grafana Helm 차트 배포하기

Grafana Helm 저장소를 설정한 후 Kubernetes 클러스터에 배포를 시작할 수 있습니다.

Grafana Helm 차트를 배포할 때는 기본 네임스페이스에 의존하지 말고 별도의 네임스페이스를 사용하세요. 기본 네임스페이스에는 이미 다른 애플리케이션이 실행 중일 수 있어 충돌과 기타 잠재적인 문제가 발생할 수 있습니다.

Kubernetes에서 새 네임스페이스를 만들면 클러스터 리소스를 더 잘 구성하고 할당하고 관리할 수 있습니다. 자세한 내용은 [네임스페이스](https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/)를 참고하세요.

1. 네임스페이스를 만들려면 다음 명령을 실행합니다.

    ```bash
    kubectl create namespace monitoring
    ```

    네임스페이스가 성공적으로 만들어졌음을 의미하는, 다음과 비슷한 출력이 표시됩니다.

    ```bash
    namespace/monitoring created
    ```

1. 다음 명령을 사용하여 공식 `grafana-community/grafana` 저장소를 검색합니다.

    `helm search repo <repo-name/package-name>`

    예를 들어 다음 명령은 최신 버전의 Grafana 차트를 설치할 Grafana Helm 차트의 목록을 제공합니다.

    ```bash
    helm search repo grafana-community/grafana
    ```

1. 다음 명령을 실행하여 네임스페이스 안에 Grafana Helm 차트를 배포합니다.

    ```bash
    helm install my-grafana grafana-community/grafana --namespace monitoring
    ```

    각 항목의 의미는 다음과 같습니다.

    - `helm install`: 차트를 Kubernetes 클러스터에 배포하여 설치합니다.
    - `my-grafana`: 제공한 논리적 차트 이름입니다.
    - `grafana-community/grafana`: 설치할 저장소와 패키지 이름입니다.
    - `--namespace`: 차트를 배포하려는 Kubernetes 네임스페이스(즉 `monitoring`)입니다.

1. 배포 상태를 확인하려면 다음 명령을 실행하고 **STATUS** 열에 `deployed`가 나타나는지 확인합니다.

    ```bash
    helm list -n monitoring
    ```

    다음과 비슷한 출력이 표시되어야 합니다.

    ```bash
    NAME            NAMESPACE       REVISION        UPDATED                                 STATUS          CHART          APP VERSION
    my-grafana      monitoring      1               2024-01-13 23:06:42.737989554 +0000 UTC deployed        grafana-6.59.0 10.1.0
    ```

1. 네임스페이스에 있는 모든 객체의 전체 상태를 확인하려면 다음 명령을 실행합니다.

    ```bash
    kubectl get all -n monitoring
    ```

    **STATUS** 열에 오류나 경고가 있으면 로그를 확인하고 이 문서의 문제 해결 절을 참고하세요.

### Grafana에 접근하기

이 절에서는 웹 브라우저를 통해 Grafana에 접근하기 위해 완료해야 하는 단계를 설명합니다.

1. 다음 `helm get notes` 명령을 실행합니다.

    ```bash
    helm get notes my-grafana -n monitoring
    ```

    이 명령은 차트 노트를 출력합니다. 다음에 대한 전체 방법을 제공하는 `NOTES` 출력이 표시됩니다.

    - Grafana 관리자 계정의 로그인 비밀번호를 디코딩하는 방법
    - 웹 브라우저에서 Grafana 서비스에 접근하는 방법

1. Grafana 관리자 비밀번호를 얻으려면 다음과 같이 명령을 실행합니다.

    ```bash
    kubectl get secret --namespace monitoring my-grafana -o jsonpath="{.data.admin-password}" | base64 --decode ; echo
    ```

    그러면 관리자 계정의 비밀번호인 디코딩된 `base64` 문자열 출력이 제공됩니다.

1. 디코딩된 비밀번호를 컴퓨터의 파일에 저장합니다.

1. 웹 브라우저에서 Grafana 서비스에 접근하려면 다음 명령을 실행합니다.

    ```bash
    export POD_NAME=$(kubectl get pods --namespace monitoring -l "app.kubernetes.io/name=grafana,app.kubernetes.io/instance=my-grafana" -o jsonpath="{.items[0].metadata.name}")
    ```

    위의 명령은 배포된 파드의 전체 이름을 저장하는 `POD_NAME`이라는 셸 변수를 내보냅니다.

1. 다음 포트 포워딩 명령을 실행하여 Grafana 파드가 포트 `3000`에서 수신 대기하게 합니다.

    ```bash
    kubectl --namespace monitoring port-forward $POD_NAME 3000
    ```

    포트 포워딩에 대한 자세한 내용은 [포트 포워딩을 사용하여 클러스터의 애플리케이션에 접근하기](https://kubernetes.io/docs/tasks/access-application-cluster/port-forward-access-application-cluster/)를 참고하세요.

1. 브라우저에서 `127.0.0.1:3000`으로 이동합니다.

1. Grafana 로그인 페이지가 나타납니다.

1. 로그인하려면 사용자 이름에 `admin`을 입력합니다.

1. 비밀번호에는 앞에서 디코딩하여 파일에 저장한 것을 붙여 넣습니다.

## Grafana 기본 설정 사용자 지정하기

Helm은 널리 사용되는 Kubernetes용 패키지 관리자입니다. 다양한 환경에서 재사용할 수 있도록 Kubernetes 리소스 매니페스트를 묶습니다. 이러한 매니페스트는 템플릿 언어로 작성되어 있어 `values.yaml` 파일이나 Helm의 인라인 방식을 통해 설정 값을 제공하여 매니페스트에서 해당 설정이 들어갈 자리 표시자를 바꿀 수 있습니다.

`values.yaml` 파일을 사용하면 이미지 버전, 리소스 제한, 서비스 설정 같은 다양한 매개변수의 값을 지정하여 차트의 설정을 사용자 지정할 수 있습니다.

`values.yaml` 파일의 값을 수정하면 helm install 또는 upgrade 명령을 사용하여 Helm 차트의 배포를 특정 요구 사항에 맞출 수 있습니다. Helm 설정에 대한 자세한 내용은 [Values 파일](https://helm.sh/docs/chart_template_guide/values_files/)을 참고하세요.

### values.yaml 파일 다운로드하기

설정을 변경하려면 Grafana Helm 차트 저장소에서 `values.yaml` 파일을 다운로드합니다.

https://github.com/grafana-community/helm-charts/blob/main/charts/grafana/values.yaml

!!! note

    사용 사례 요구 사항에 따라 설정 변경 사항이 포함된 단일 YAML 파일을 사용하거나 여러 YAML 파일을 만들 수 있습니다.

### 영구 저장소 활성화하기 **(권장)**

기본적으로 영구 저장소는 비활성화되어 있습니다. 즉 Grafana는 임시 저장소를 사용하며 모든 데이터는 컨테이너의 파일 시스템 안에 저장됩니다. 컨테이너가 중지되거나 다시 시작되거나 충돌하면 이 데이터는 손실됩니다.

컨테이너 재시작이나 장애가 발생해도 데이터가 유지되고 손실되지 않게 하려면 Grafana Helm 차트에서 영구 저장소를 활성화하는 것을 강력히 권장합니다.

Grafana Helm 차트에서 영구 저장소를 활성화하면 프로덕션 환경에서 Grafana를 실행하기 위한 안정적인 솔루션을 확보할 수 있습니다.

Grafana Helm 차트에서 영구 저장소를 활성화하려면 다음 단계를 완료하세요.

1. 즐겨 사용하는 편집기에서 `values.yaml` 파일을 엽니다.

1. 값을 편집하고 `persistence` 섹션에서 `enable` 플래그를 `false`에서 `true`로 변경합니다.

    ```yaml
    .......
    ............
    ......
    persistence:
      type: pvc
      enabled: true
      # storageClassName: default
    .......
    ............
    ......
    ```

1. `values.yaml` 파일을 지정하여 다음 `helm upgrade` 명령을 실행하면 변경 사항이 적용됩니다.

    ```bash
    helm upgrade my-grafana grafana-community/grafana -f values.yaml -n monitoring
    ```

이제 PVC가 대시보드, 데이터 소스 등 모든 데이터를 저장합니다.

### 플러그인 설치하기(예: Zabbix 앱, 시계 패널 등)

공식 및 커뮤니티 [플러그인 페이지](https://grafana.com/grafana/plugins)에서 Grafana에 플러그인을 설치할 수 있습니다. 이러한 플러그인을 사용하면 새 시각화 유형, 데이터 소스, 애플리케이션을 추가하여 데이터를 더 잘 시각화할 수 있습니다.

Grafana는 현재 패널, 데이터 소스, 앱이라는 세 가지 유형의 플러그인을 지원합니다. 플러그인 관리에 대한 자세한 내용은 [플러그인 관리](https://grafana.com/docs/grafana/latest/administration/plugin-management/)를 참고하세요.

Grafana Helm 차트에 플러그인을 설치하려면 다음 단계를 완료하세요.

1. 즐겨 사용하는 편집기에서 `values.yaml` 파일을 엽니다.

1. `plugins:`라고 되어 있는 줄을 찾아 해당 섹션 아래에 설치하려는 플러그인을 정의합니다.

    ```yaml
    .......
    ............
    ......
    plugins:
    # here we are installing two plugins, make sure to keep the indentation correct as written here.

    - alexanderzobnin-zabbix-app
    - grafana-clock-panel
    .......
    ............
    ......
    ```

1. 변경 사항을 저장하고 `helm upgrade` 명령을 사용하여 플러그인을 설치합니다.

    ```bash
    helm upgrade my-grafana grafana-community/grafana -f values.yaml -n monitoring
    ```

1. 브라우저에서 `127.0.0.1:3000`으로 이동합니다.

1. Grafana 로그인 페이지가 나타나면 관리자 자격 증명으로 로그인합니다.

1. UI -> Administration -> Plugins로 이동합니다.

1. 위의 플러그인을 검색하면 설치된 것으로 표시되어야 합니다.

### 사설 CA(인증 기관) 설정하기

많은 기업 네트워크에서 TLS 인증서는 사설 인증 기관에서 발급되며 기본적으로(제공된 OS 신뢰 체인을 사용할 때) 신뢰되지 않습니다.

Grafana 인스턴스가 이러한 사설 CA에서 발급한 인증서를 노출하는 서비스와 상호 작용해야 하면 Grafana가 루트 인증서를 신뢰하도록 해야 합니다.

다음과 같은 경우 이를 설정해야 할 수 있습니다.

- 다른 자체 호스팅 시스템에 연결해야 하는 플러그인이 있는 경우. 예를 들어 Grafana Enterprise Metrics, Logs 또는 Traces(GEM, GEL, GET) 플러그인을 설치했고 GEM(또는 GEL/GET) 클러스터가 사설 인증서를 사용하는 경우입니다.
- 사설 인증서로 HTTPS에서 수신 대기하는 데이터 소스에 연결하려는 경우.
- 영속성을 위한 백엔드 데이터베이스나 전송 중 암호화에 사설 인증서를 사용하는 캐싱 서비스를 사용하는 경우.

경우에 따라 Grafana 안에서 자체 서명 인증서를 지정하거나(일부 데이터 소스처럼) TLS 인증서 유효성 검사를 건너뛰도록 선택할 수 있습니다(반드시 필요한 경우가 아니면 권장되지 않습니다).

전체 인스턴스(플러그인, 데이터 소스, 백엔드 연결)에서 동작하는 간단한 해결책은 Kubernetes 배포에 자체 서명 CA 인증서를 추가하는 것입니다.

1. 인증서가 포함된 ConfigMap을 만들어 Kubernetes 클러스터에 배포합니다.

    ```yaml
    # grafana-ca-configmap.yaml
    ---
    apiVersion: v1
    kind: ConfigMap
    metadata:
      name: grafana-ca-cert
    data:
      ca.pem: |
        -----BEGIN CERTIFICATE-----
        (rest of the CA cert)
        -----END CERTIFICATE-----
    ```

    ```bash
    kubectl apply --filename grafana-ca-configmap.yaml --namespace monitoring
    ```

1. 즐겨 사용하는 편집기에서 Helm `values.yaml` 파일을 엽니다.

1. `extraConfigmapMounts:`라고 되어 있는 줄을 찾아 해당 섹션 아래에 마운트하려는 추가 ConfigMap을 지정합니다.

    ```yaml
    .......
    ............
    ......
    extraConfigmapMounts:
       - name: ca-certs-configmap
         mountPath: /etc/ssl/certs/ca.pem
         subPath: ca.pem
         configMap: grafana-ca-cert
         readOnly: true
    .......
    ............
    ......
    ```

1. 변경 사항을 저장하고 `helm upgrade` 명령을 사용하여 Grafana 배포를 업데이트하고 새 ConfigMap을 마운트합니다.

    ```bash
    helm upgrade my-grafana grafana-community/grafana --values values.yaml --namespace monitoring
    ```

## 문제 해결

이 절에는 Helm을 통해 Kubernetes에 Grafana를 배포할 때 도움이 될 수 있는 문제 해결 팁이 포함되어 있습니다.

### 로그 수집하기

문제를 해결할 때는 Grafana 서버 로그를 보는 것이 중요합니다.

Grafana 로그를 확인하려면 다음 명령을 실행합니다.

```bash
# dump Pod logs for a Deployment (single-container case)

kubectl logs --namespace=monitoring deploy/my-grafana
```

배포에 여러 컨테이너가 실행 중이면 다음 명령을 실행하여 Grafana 배포의 로그만 가져옵니다.

```bash
# dump Pod logs for a Deployment (multi-container case)

kubectl logs --namespace=monitoring deploy/grafana -c my-grafana
```

Kubernetes 애플리케이션 로그 접근에 대한 자세한 내용은 [파드](https://kubernetes.io/docs/reference/kubectl/cheatsheet/#interacting-with-running-pods)와 [배포](https://kubernetes.io/docs/reference/kubectl/cheatsheet/#interacting-with-deployments-and-services)를 참고하세요.

### 로그 수준 높이기

기본적으로 Grafana 로그 수준은 `info`로 설정되어 있지만 문제를 진단하고 해결하는 데 필요한 정보를 가져오기 위해 `debug` 모드로 높일 수 있습니다. Grafana 로그 수준에 대한 자세한 내용은 [로그 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#log)를 참고하세요.

로그 수준을 `debug` 모드로 높이려면 다음 단계를 따르세요.

1. 즐겨 사용하는 편집기에서 `values.yaml` 파일을 열고 `grafana.ini` 문자열을 검색하면 로그 모드에 대한 섹션이 있습니다.

1. `mode: console` 줄 바로 아래에 level: `debug`를 추가합니다.

    ```yaml
    # This is the values.yaml file
       .....
    .......
    ....
    grafana.ini:
    paths:
       data: /var/lib/grafana/
       .....
    .......
    ....
       mode: console
       level: debug
    ```

    들여쓰기 수준을 같게 유지해야 합니다. 그렇지 않으면 동작하지 않습니다.

1. 이제 이를 적용하려면 다음과 같이 `helm upgrade` 명령을 실행합니다.

    ```bash
    helm upgrade my-grafana grafana-community/grafana -f values.yaml -n monitoring
    ```

1. 확인하려면 제공된 `IP:Port`를 사용하여 브라우저에서 Grafana UI에 접근합니다. Grafana 로그인 페이지가 나타납니다.

1. Grafana에 로그인하려면 사용자 이름에 `admin`을 입력하고 앞에서 디코딩한 비밀번호를 붙여 넣습니다. Server Admin > Settings로 이동한 다음 log를 검색합니다. 수준이 `debug` 모드로 표시되어야 합니다.

### Grafana 관리자 시크릿(로그인 자격 증명) 재설정하기

기본적으로 슈퍼 관리자 계정의 로그인 자격 증명은 `secrets`를 통해 생성됩니다. 하지만 이는 쉽게 변경할 수 있습니다. 이를 위해 다음 단계를 따르세요.

1. `values.yaml` 파일을 편집하고 `adminPassword` 문자열을 검색합니다. 여기에서 새 비밀번호를 정의할 수 있습니다.

    ```yaml
    # Administrator credentials when not using an existing secret (see below)
    adminUser: admin
    adminPassword: admin
    ```

1. 그런 다음 다음과 같이 `helm upgrade` 명령을 사용합니다.

    ```bash
    helm upgrade my-grafana grafana-community/grafana -f values.yaml -n monitoring
    ```

    이제 이 명령으로 슈퍼 관리자 로그인 자격 증명의 사용자 이름과 비밀번호가 모두 `admin`이 됩니다.

1. 확인하려면 Grafana에 로그인하고 사용자 이름과 비밀번호에 모두 `admin`을 입력합니다. 슈퍼 관리자로 로그인할 수 있어야 합니다.

## Grafana 배포 제거하기

Grafana 배포를 제거하려면 다음 명령을 실행합니다.

`helm uninstall <RELEASE-NAME> <NAMESPACE-NAME>`

```bash
helm uninstall my-grafana -n monitoring
```

그러면 지정된 네임스페이스 monitoring에서 모든 객체가 삭제됩니다.

네임스페이스 `monitoring`을 삭제하려면 다음 명령을 실행합니다.

```bash
kubectl delete namespace monitoring
```
