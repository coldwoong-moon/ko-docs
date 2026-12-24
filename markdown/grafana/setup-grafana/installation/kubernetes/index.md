<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/installation/kubernetes/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Kubernetes에 Grafana 배포하기

이 페이지에서는 Kubernetes 매니페스트로 설정하여 Kubernetes에 Grafana를 설치하고 실행하는 방법을 안내합니다. Helm을 선호한다면 [Grafana Helm 커뮤니티 차트](https://github.com/grafana/helm-charts)를 참고하세요.

Kubernetes에 Grafana를 설치하는 방법을 더 알아보려면 이 동영상을 보세요. [동영상](https://www.youtube.com/watch?v=DEv5wtZxNCk)

## 시작하기 전에

이 가이드를 따라 하려면 다음이 필요합니다.

- 로컬에서, 또는 원격의 퍼블릭이나 프라이빗 클라우드에서 실행 중인 최신 버전의 [Kubernetes](https://kubernetes.io/)가 필요합니다.

- 로컬 환경에서 사용할 계획이라면 [minikube](https://minikube.sigs.k8s.io/docs/), [kind](https://kind.sigs.k8s.io/), [Docker Desktop](https://docs.docker.com/desktop/kubernetes/) 등 다양한 Kubernetes 옵션을 사용할 수 있습니다.

- 프로덕션 환경에서 Kubernetes를 사용할 계획이라면 [Google Kubernetes Engine(GKE)](https://cloud.google.com/kubernetes-engine), [Amazon Elastic Kubernetes Service(EKS)](https://aws.amazon.com/eks/), [Azure Kubernetes Service(AKS)](https://azure.microsoft.com/en-us/products/kubernetes-service/) 같은 관리형 클라우드 서비스를 이용하는 것이 좋습니다.

## 시스템 요구 사항

이 섹션에서는 최소 하드웨어 및 소프트웨어 요구 사항을 설명합니다.

### 최소 하드웨어 요구 사항

- 디스크 공간: 1 GB
- 메모리: 750 MiB(약 750 MB)
- CPU: 250m(약 0.25코어)

### 지원하는 데이터베이스

지원하는 데이터베이스 목록은 [지원하는 데이터베이스](../index.md#supported-databases)를 참고하세요.

### 지원하는 웹 브라우저

지원하는 웹 브라우저 목록은 [지원하는 웹 브라우저](../index.md#supported-web-browsers)를 참고하세요.

!!! note

    Grafana의 기본 포트인 `3000` 포트를 네트워크 환경에서 활성화하세요.

## Kubernetes에 Grafana OSS 배포하기

이 섹션에서는 Kubernetes를 사용하여 Grafana OSS를 설치하는 방법을 설명합니다.

!!! note

    Kubernetes에 Grafana Enterprise를 설치하려면 [Kubernetes에 Grafana Enterprise 배포하기](#deploy-grafana-enterprise-on-kubernetes)를 참고하세요.

Kubernetes에 애플리케이션을 배포하면 기본 네임스페이스를 사용하는데, 여기에는 이미 다른 애플리케이션이 실행 중일 수 있습니다. 이로 인해 충돌이나 다른 문제가 발생할 수 있습니다.

클러스터 리소스를 더 잘 관리하고 구성하고 할당하려면 Kubernetes에 새 네임스페이스를 만드는 것이 좋습니다. 네임스페이스에 관한 자세한 내용은 공식 [Kubernetes 문서](https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/)를 참고하세요.

1. 네임스페이스를 만들려면 다음 명령을 실행합니다.

    ```bash
    kubectl create namespace my-grafana
    ```

    이 예제에서 네임스페이스는 `my-grafana`입니다.

1. 새로 만든 네임스페이스를 확인하고 살펴보려면 다음 명령을 실행합니다.

    ```bash
    kubectl get namespace my-grafana
    ```

    명령의 출력은 새로 만든 네임스페이스에 관한 자세한 정보를 제공합니다.

1. `grafana.yaml`이라는 이름의 YAML 매니페스트 파일을 만듭니다. 이 파일에는 배포에 필요한 코드가 들어갑니다.

    ```bash
    touch grafana.yaml
    ```

    다음 단계에서는 YAML 파일에 다음 세 가지 오브젝트를 정의합니다.

    | 오브젝트 | 설명 |
    | --- | --- |
    | Persistent Volume Claim(PVC) | 이 오브젝트는 데이터를 저장합니다. |
    | Service | 이 오브젝트는 디플로이먼트에 정의된 파드에 네트워크 접근을 제공합니다. |
    | Deployment | 이 오브젝트는 파드를 만들고, 파드가 최신 상태로 유지되게 하며, 레플리카셋과 롤링 업데이트를 관리합니다. |

1. 다음 내용을 복사해 붙여 넣고 `grafana.yaml` 파일에 저장합니다.

    ```yaml
    ---
    apiVersion: v1
    kind: PersistentVolumeClaim
    metadata:
      name: grafana-pvc
    spec:
      accessModes:
        - ReadWriteOnce
      resources:
        requests:
          storage: 1Gi
    ---
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      labels:
        app: grafana
      name: grafana
    spec:
      selector:
        matchLabels:
          app: grafana
      template:
        metadata:
          labels:
            app: grafana
        spec:
          securityContext:
            fsGroup: 472
            supplementalGroups:
              - 0
          containers:
            - name: grafana
              image: grafana/grafana:latest
              imagePullPolicy: IfNotPresent
              ports:
                - containerPort: 3000
                  name: http-grafana
                  protocol: TCP
              readinessProbe:
                failureThreshold: 3
                httpGet:
                  path: /robots.txt
                  port: 3000
                  scheme: HTTP
                initialDelaySeconds: 10
                periodSeconds: 30
                successThreshold: 1
                timeoutSeconds: 2
              livenessProbe:
                failureThreshold: 3
                initialDelaySeconds: 30
                periodSeconds: 10
                successThreshold: 1
                tcpSocket:
                  port: 3000
                timeoutSeconds: 1
              resources:
                requests:
                  cpu: 250m
                  memory: 750Mi
              volumeMounts:
                - mountPath: /var/lib/grafana
                  name: grafana-pv
          volumes:
            - name: grafana-pv
              persistentVolumeClaim:
                claimName: grafana-pvc
    ---
    apiVersion: v1
    kind: Service
    metadata:
      name: grafana
    spec:
      ports:
        - port: 3000
          protocol: TCP
          targetPort: http-grafana
      selector:
        app: grafana
      sessionAffinity: None
      type: LoadBalancer
    ```

1. 다음 명령을 실행하여 매니페스트를 Kubernetes API 서버로 보냅니다.

    ```bash
    kubectl apply -f grafana.yaml --namespace=my-grafana
    ```

    이 명령은 PVC, Deployment, Service 오브젝트를 만듭니다.

1. 다음 단계를 완료하여 각 오브젝트의 배포 상태를 확인합니다.

    a. PVC는 다음 명령을 실행합니다.

    ```bash
    kubectl get pvc --namespace=my-grafana -o wide
    ```

    b. Deployment는 다음 명령을 실행합니다.

    ```bash
    kubectl get deployments --namespace=my-grafana -o wide
    ```

    c. Service는 다음 명령을 실행합니다.

    ```bash
    kubectl get svc --namespace=my-grafana -o wide
    ```

## 관리형 K8s 제공업체에서 Grafana에 접근하기

이 작업에서는 관리형 Kubernetes 제공업체에 배포한 Grafana에 웹 브라우저로 접근합니다. Grafana를 관리형 Kubernetes 제공업체에 배포했다면 웹 브라우저로 간단히 접근할 수 있습니다. 클라우드 제공업체의 **LoadBalancer**를 사용하며, 외부 로드 밸런서의 라우트가 여기로 자동으로 만들어지기 때문입니다.

1. 다음 명령을 실행하여 배포 정보를 가져옵니다.

    ```bash
    kubectl get all --namespace=my-grafana
    ```

    반환되는 출력은 다음과 비슷해야 합니다.

    ```bash
    NAME                           READY   STATUS    RESTARTS   AGE
    pod/grafana-69946c9bd6-kwjb6   1/1     Running   0          7m27s

    NAME              TYPE           CLUSTER-IP     EXTERNAL-IP      PORT(S)          AGE
    service/grafana   LoadBalancer   10.5.243.226   1.120.130.330   3000:31171/TCP   7m27s

    NAME                      READY   UP-TO-DATE   AVAILABLE   AGE
    deployment.apps/grafana   1/1     1            1           7m29s

    NAME                                 DESIRED   CURRENT   READY   AGE
    replicaset.apps/grafana-69946c9bd6   1         1         1       7m30s
    ```

1. 출력에서 **EXTERNAL-IP** 값을 찾아 브라우저에 입력합니다.

    Grafana 로그인 페이지가 나타납니다.

1. 로그인하려면 사용자 이름과 비밀번호에 모두 `admin`을 입력합니다.

1. EXTERNAL-IP가 보이지 않으면 다음 단계를 완료합니다.

    a. 다음 명령을 실행하여 Grafana 서비스를 `3000` 포트로 포트 포워딩합니다.

    ```bash
    kubectl port-forward service/grafana 3000:3000 --namespace=my-grafana
    ```

    포트 포워딩에 대한 자세한 내용은 [포트 포워딩을 사용하여 클러스터의 애플리케이션에 접근하기](https://kubernetes.io/docs/tasks/access-application-cluster/port-forward-access-application-cluster/)를 참고하세요.

    b. 브라우저에서 `localhost:3000`으로 이동합니다.

    Grafana 로그인 페이지가 나타납니다.

    c. 로그인하려면 사용자 이름과 비밀번호에 모두 `admin`을 입력합니다.

## minikube를 사용하여 Grafana에 접근하기

minikube를 사용할 때 웹 브라우저에서 Grafana UI에 접근하는 방법은 여러 가지입니다. minikube에 관한 자세한 내용은 [minikube 안에서 실행 중인 애플리케이션에 접근하는 방법](https://minikube.sigs.k8s.io/docs/handbook/accessing/)을 참고하세요.

이 섹션에서는 minikube에서 실행 중인 애플리케이션에 접근하는 가장 일반적인 두 가지 옵션을 소개합니다.

### 옵션 1: 서비스 노출하기

이 옵션은 `grafana.yaml` 서비스 매니페스트의 `type: LoadBalancer`를 사용하며, 이를 통해 `minikube service` 명령으로 서비스에 접근할 수 있습니다. 자세한 내용은 [minikube Service 명령 사용법](https://minikube.sigs.k8s.io/docs/commands/service/)을 참고하세요.

1. 다음 명령을 실행하여 Grafana 서비스 IP를 가져옵니다.

    ```bash
    minikube service grafana --namespace=my-grafana
    ```

    출력은 로컬 클러스터에 있는 서비스의 Kubernetes URL을 반환합니다.

    ```bash
    |------------|---------|-------------|------------------------------|
    | NAMESPACE  |  NAME   | TARGET PORT |             URL              |
    |------------|---------|-------------|------------------------------|
    | my-grafana | grafana |        3000 | http://192.168.122.144:32182 |
    |------------|---------|-------------|------------------------------|
    Opening service my-grafana/grafana in default browser...
    http://192.168.122.144:32182
    ```

1. `curl` 명령을 실행하여, 이상적인 상황에서 해당 연결이 브라우저에서 동작할지 확인합니다.

    ```bash
    curl 192.168.122.144:32182
    ```

    다음 출력 예제는 엔드포인트를 찾았음을 보여 줍니다.

    `<a href="/login">Found</a>.`

1. 위 명령에서 제공된 IP:Port를 사용하여 브라우저에서 Grafana UI에 접근합니다. 예: `192.168.122.144:32182`

    Grafana 로그인 페이지가 나타납니다.

1. Grafana에 로그인하려면 사용자 이름과 비밀번호에 모두 `admin`을 입력합니다.

### 옵션 2: 포트 포워딩 사용하기

옵션 1이 minikube 환경에서 동작하지 않는다면(대부분 네트워크에 따라 달라집니다), 대안으로 Grafana 서비스에 `3000` 포트의 포트 포워딩 옵션을 사용할 수 있습니다.

포트 포워딩에 관한 자세한 내용은 [포트 포워딩을 사용하여 클러스터의 애플리케이션에 접근하기](https://kubernetes.io/docs/tasks/access-application-cluster/port-forward-access-application-cluster/)를 참고하세요.

1. minikube IP 주소를 찾으려면 다음 명령을 실행합니다.

    ```bash
    minikube ip
    ```

    출력에는 포트 포워딩 중에 Grafana 파드에 접근할 때 사용하는 IP 주소가 들어 있습니다.

    파드는 Kubernetes에서 가장 작은 배포 단위이며, Kubernetes 클러스터에서 애플리케이션을 실행하기 위한 핵심 구성 요소입니다. 파드에 관한 자세한 내용은 [파드](https://kubernetes.io/docs/concepts/workloads/pods/)를 참고하세요.

1. Grafana 파드 정보를 가져오려면 다음 명령을 실행합니다.

    ```bash
    kubectl get pods --namespace=my-grafana
    ```

    출력은 다음과 비슷해야 합니다.

    ```bash
    NAME                       READY   STATUS    RESTARTS   AGE
    grafana-58445b6986-dxrrw   1/1     Running   0          9m54s
    ```

    출력의 `NAME` 열에 포트 포워딩에 사용할 Grafana 파드 이름이 표시됩니다.

1. 다음 명령을 실행하여 파드에서 포트 포워딩을 활성화합니다.

    ```bash
    kubectl port-forward pod/grafana-58445b6986-dxrrw --namespace=my-grafana --address 0.0.0.0 3000:3000
    ```

1. 웹 브라우저에서 Grafana UI에 접근하려면 minikube IP를 포워딩된 포트와 함께 입력합니다. 예: `192.168.122.144:3000`

    Grafana 로그인 페이지가 나타납니다.

1. Grafana에 로그인하려면 사용자 이름과 비밀번호에 모두 `admin`을 입력합니다.

## 롤링 업데이트 전략으로 기존 배포 업데이트하기

롤링 업데이트는 파드 인스턴스를 새 인스턴스로 점진적으로 업데이트하여 중단 시간 없이 배포를 업데이트할 수 있게 합니다. 새 파드는 사용 가능한 리소스가 있는 노드에 스케줄링됩니다. 롤링 업데이트에 관한 자세한 내용은 [롤링 업데이트 수행하기](https://kubernetes.io/docs/tutorials/kubernetes-basics/update/update-intro/)를 참고하세요.

다음 단계에서는 `kubectl annotate` 명령을 사용하여 메타데이터를 추가하고 배포를 추적합니다. `kubectl annotate`에 관한 자세한 내용은 [kubectl annotate 문서](https://jamesdefabia.github.io/docs/user-guide/kubectl/kubectl_annotate/)를 참고하세요.

!!! note

    `annotate` 플래그 대신 `--record` 플래그를 여전히 사용할 수 있습니다. 하지만 이 플래그는 더 이상 사용이 권장되지 않으며 향후 Kubernetes 버전에서 제거될 예정입니다. 참고: https://github.com/kubernetes/kubernetes/issues/40422

1. 롤아웃의 현재 상태를 보려면 다음 명령을 실행합니다.

    ```bash
    kubectl rollout history deployment/grafana --namespace=my-grafana
    ```

    출력은 다음과 비슷합니다.

    ```bash
    deployment.apps/grafana
    REVISION  CHANGE-CAUSE
    1         NONE
    ```

    출력은 `grafana.yaml` 파일을 적용한 뒤 업데이트되거나 변경된 것이 없음을 보여 줍니다.

1. 최초 배포의 기록을 남기기 위한 메타데이터를 추가하려면 다음 명령을 실행합니다.

    ```bash
    kubectl annotate deployment/grafana kubernetes.io/change-cause='deployed the default base yaml file' --namespace=my-grafana
    ```

1. 롤아웃 이력을 살펴보고 변경 사항을 확인하려면 다음 명령을 실행합니다.

    ```bash
    kubectl rollout history deployment/grafana --namespace=my-grafana
    ```

    앞서 `CHANGE-CAUSE`에 추가한 업데이트된 정보가 보여야 합니다.

### Grafana 이미지 버전 변경하기

1. 배포된 Grafana 버전을 변경하려면 다음 `kubectl edit` 명령을 실행합니다.

    ```bash
    kubectl edit deployment grafana --namespace=my-grafana
    ```

1. 편집기에서 `kind: Deployment` 섹션 아래의 컨테이너 이미지를 변경합니다.

    예를 들면 다음과 같습니다.

    - 변경 전
        - `yaml image: grafana/grafana:12.1.0`

    - 변경 후
        - `yaml image: grafana/grafana-dev:12.2.0-17161637292`

1. 변경 사항을 저장합니다.

    파일을 저장하면 다음과 비슷한 메시지가 표시됩니다.

    ```bash
    deployment.apps/grafana edited
    ```

    이는 변경 사항이 적용되었음을 의미합니다.

1. 클러스터의 롤아웃이 성공했는지 확인하려면 다음 명령을 실행합니다.

    ```bash
    kubectl rollout status deployment grafana --namespace=my-grafana
    ```

    배포 롤아웃이 성공했다면 Grafana Dev 클러스터를 이제 사용할 수 있다는 의미입니다.

1. 배포된 모든 오브젝트의 상태를 확인하려면 다음 명령을 실행하되, 더 자세한 출력을 얻기 위해 `-o wide` 플래그를 포함합니다.

    ```bash
    kubectl get all --namespace=my-grafana -o wide
    ```

    새로 배포된 `grafana-dev` 이미지가 보여야 합니다.

1. 이를 확인하려면 위 명령에서 제공된 IP:Port를 사용하여 브라우저에서 Grafana UI에 접근합니다.

    Grafana 로그인 페이지가 나타납니다.

1. Grafana에 로그인하려면 사용자 이름과 비밀번호에 모두 `admin`을 입력합니다.
1. 오른쪽 위 모서리에서 도움말 아이콘을 클릭합니다.

    버전 정보가 나타납니다.

1. 다음 명령을 사용하여, 변경 내용을 추적하기 위한 `change cause` 메타데이터를 추가합니다.

    ```bash
    kubectl annotate deployment grafana --namespace=my-grafana kubernetes.io/change-cause='using grafana-dev:12.2.0-17161637292 for testing'
    ```

1. 확인하려면 `kubectl rollout history` 명령을 실행합니다.

    ```bash
    kubectl rollout history deployment grafana --namespace=my-grafana
    ```

    다음과 비슷한 출력이 표시됩니다.

    ```bash
    deployment.apps/grafana
    REVISION  CHANGE-CAUSE
    1         deploying the default yaml
    2         using grafana-dev:12.2.0-17161637292 for testing
    ```

이는 `REVISION#2`가 현재 버전임을 의미합니다.

!!! note

    `kubectl rollout history deployment` 명령 출력의 마지막 줄이 현재 Kubernetes 환경에서 활성화되어 실행 중인 버전입니다.

### 배포 롤백하기

크래시 루프나 버그 등으로 Grafana 배포가 불안정해지면 배포를 이전 버전(`REVISION`)으로 롤백할 수 있습니다.

기본적으로 Kubernetes 배포 롤아웃 이력은 시스템에 남아 있으므로 언제든지 롤백할 수 있습니다. 자세한 내용은 [이전 리비전으로 롤백하기](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-back-to-a-previous-revision)를 참고하세요.

1. 사용할 수 있는 모든 `REVISION` 값을 나열하려면 다음 명령을 실행합니다.

    ```bash
    kubectl rollout history deployment grafana --namespace=my-grafana
    ```

1. 이전 버전으로 롤백하려면 `kubectl rollout undo` 명령에 리비전 번호를 지정하여 실행합니다.

    예: 이전 버전으로 롤백하려면 `kubectl rollout history deployment` 명령을 실행한 뒤 나타나는 `REVISION` 번호를 `--to-revision` 매개변수에 지정합니다.

    ```bash
    kubectl rollout undo deployment grafana --to-revision=1 --namespace=my-grafana
    ```

1. 클러스터의 롤백이 성공했는지 확인하려면 다음 명령을 실행합니다.

    ```bash
    kubectl rollout status deployment grafana --namespace=my-grafana
    ```

1. 위 명령에서 제공된 IP:Port를 사용하여 브라우저에서 Grafana UI에 접근합니다.

    Grafana 로그인 페이지가 나타납니다.

1. Grafana에 로그인하려면 사용자 이름과 비밀번호에 모두 `admin`을 입력합니다.
1. 오른쪽 위 모서리에서 도움말 아이콘을 클릭하여 버전 번호를 표시합니다.

1. 새 롤아웃 이력을 보려면 다음 명령을 실행합니다.

    ```bash
    kubectl rollout history deployment grafana --namespace=my-grafana
    ```

다른 `REVISION`으로 돌아가야 한다면 위 단계를 반복하면서 `--to-revision` 매개변수에 올바른 리비전 번호를 사용하면 됩니다.

## 설정 파일을 사용하여 Grafana 리소스 프로비저닝하기

프로비저닝은 Grafana가 시작될 때 설정 파일에 지정된 리소스를 추가, 업데이트, 삭제할 수 있습니다. 자세한 내용은 [Grafana 프로비저닝](../../../administration/provisioning/index.md)을 참고하세요.

이 섹션에서는 영구 볼륨으로 설정 파일을 Grafana 파드에 제공하여 Kubernetes 안에서 Grafana 리소스를 프로비저닝하는 일반적인 방법을 설명합니다.

1. `grafana.yaml` 파일에 새 `PersistentVolumeClaim`을 추가합니다.

    ```yaml
    ---
    apiVersion: v1
    kind: PersistentVolumeClaim
    metadata:
      name: grafana-provisioning-pvc
    spec:
      accessModes:
        - ReadWriteOnce
      resources:
        requests:
          storage: 1Mi
    ```

1. `grafana.yaml` 파일에서 다음과 같이 영구 볼륨을 `/etc/grafana/provisioning`에 마운트합니다.

    ```yaml
    ...
        volumeMounts:
          - mountPath: /etc/grafana/provisioning
            name: grafana-provisioning-pv
          ...
    volumes:
      - name: grafana-provisioning-pv
        persistentVolumeClaim:
          claimName: grafana-provisioning-pvc
    ...
    ```

1. 추가하려는 프로비저닝 리소스를 찾거나 만듭니다. 예를 들어 음소거 시간(경보 리소스)을 추가하는 `alerting.yaml` 파일을 만듭니다.

    ```yaml
    apiVersion: 1
    muteTimes:
      - orgId: 1
        name: MuteWeekends
        time_intervals:
          - weekdays: [saturday, sunday]
    ```

1. 기본적으로 경보 리소스의 설정 파일은 `provisioning/alerting` 디렉터리에 두어야 합니다.

    `alerting.yaml` 파일을 `alerting`이라는 디렉터리에 저장하세요. 이어서 이 `alerting` 디렉터리를 Grafana 파드의 `/etc/grafana/provisioning` 폴더에 제공합니다.

1. 먼저 실행 중인 Grafana 파드에서 프로비저닝 디렉터리의 내용을 확인합니다.

    ```bash
    kubectl exec -n my-grafana <pod_name> -- ls /etc/grafana/provisioning/
    ```

    ```bash
    kubectl exec -n my-grafana <pod_name> -- ls /etc/grafana/provisioning/alerting
    ```

    `alerting` 폴더가 아직 없으므로 마지막 명령은 `No such file or directory` 오류를 출력해야 합니다.

1. 로컬 `alerting` 디렉터리를 Grafana 파드의 `/etc/grafana/provisioning/`에 복사합니다.

    ```bash
    kubectl cp alerting my-grafana/<pod_name>:/etc/grafana/provisioning/
    ```

    다음 폴더를 제공하면 같은 과정으로 다른 Grafana 리소스도 프로비저닝할 수 있습니다.

    - `provisioning/dashboards`
    - `provisioning/datasources`
    - `provisioning/plugins`

1. 실행 중인 Grafana 파드의 `alerting` 디렉터리에 `alerting.yaml` 파일이 들어 있는지 확인합니다.

    ```bash
    kubectl exec -n my-grafana <pod_name> -- ls /etc/grafana/provisioning/alerting
    ```

1. Grafana 파드를 재시작하여 리소스를 프로비저닝합니다.

    ```bash
    kubectl rollout restart -n my-grafana deployment --selector=app=grafana
    ```

    `rollout restart`는 이전 파드를 종료하고 새 파드를 확장한다는 점에 유의하세요. 이전 파드가 종료되면 새 파드에서 포트 포워딩을 활성화해야 할 수 있습니다. 방법은 이 가이드의 앞부분에 있는 포트 포워딩 관련 섹션을 참고하세요.

1. Grafana 인스턴스 안에 Grafana 리소스가 제대로 프로비저닝되었는지 확인합니다.

## 문제 해결

이 섹션에는 Kubernetes에 Grafana를 배포할 때 도움이 될 수 있는 문제 해결 팁이 있습니다.

### 로그 수집하기

문제를 해결할 때는 Grafana 서버 로그를 보는 것이 중요합니다.

1. Grafana 로그를 확인하려면 다음 명령을 실행합니다.

    ```bash
    # dump Pod logs for a Deployment (single-container case)
    kubectl logs --namespace=my-grafana deploy/grafana
    ```

1. 배포에서 여러 컨테이너가 실행 중이라면 다음 명령을 실행하여 Grafana 배포의 로그만 가져옵니다.

    ```bash
    # dump Pod logs for a Deployment (multi-container case)
    kubectl logs --namespace=my-grafana deploy/grafana -c grafana
    ```

Kubernetes 애플리케이션 로그 접근에 대한 자세한 내용은 [파드](https://kubernetes.io/docs/reference/kubectl/cheatsheet/#interacting-with-running-pods)와 [배포](https://kubernetes.io/docs/reference/kubectl/cheatsheet/#interacting-with-deployments-and-services)를 참고하세요.

### 로그 수준을 디버그 모드로 높이기

기본적으로 Grafana 로그 수준은 `info`로 설정되어 있지만 문제를 진단하고 해결하는 데 필요한 정보를 가져오기 위해 `debug` 모드로 높일 수 있습니다. Grafana 로그 수준에 대한 자세한 내용은 [로그 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#log)를 참고하세요.

다음 예제는 기밀이 아닌 데이터를 키-값 쌍으로 저장하는 API 오브젝트인 Kubernetes ConfigMap을 사용합니다. 자세한 내용은 [Kubernetes ConfigMap 개념](https://kubernetes.io/docs/concepts/configuration/configmap/)을 참고하세요.

1. 빈 파일을 만들어 이름을 `grafana.ini`로 지정하고 다음을 추가합니다.

    ```bash
    [log]
    ; # Either "debug", "info", "warn", "error", "critical", default is "info"
    ; # we change from info to debug level
    level = debug
    ```

    이 예제는 설정 파일에서 로그 섹션 부분을 추가합니다. 모든 기본 설정을 보려면 [Grafana 설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/) 문서를 참고하세요.

1. ConfigMap 오브젝트를 통해 설정 파일을 Kubernetes 클러스터에 추가하려면 다음 명령을 실행합니다.

    ```bash
    kubectl create configmap ge-config --from-file=/path/to/file/grafana.ini --namespace=my-grafana
    ```

1. ConfigMap 오브젝트가 만들어졌는지 확인하려면 다음 명령을 실행합니다.

    ```bash
    kubectl get configmap --namespace=my-grafana
    ```

1. `grafana.yaml` 파일을 열고, Deployment 섹션에서 사용자 지정 설정의 마운트 경로(`/etc/grafana`)를 제공하고 이를 위해 새로 만든 ConfigMap을 참조합니다.

    ```bash
    ---
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      labels:
        app: grafana
      name: grafana
    # the rest of the code remains the same.
    ...
    ....
    ...
                requests:
                cpu: 250m
                memory: 750Mi
            volumeMounts:
              - mountPath: /var/lib/grafana
                name: grafana-pv
               # This is to mount the volume for the custom configuration
              - mountPath: /etc/grafana
                name: ge-config
        volumes:
          - name: grafana-pv
            persistentVolumeClaim:
              claimName: grafana-pvc
           # This is to provide the reference to the ConfigMap for the volume
          - name: ge-config
            configMap:
              name: ge-config
    ```

1. 다음 kubectl apply 명령을 사용하여 매니페스트를 배포합니다.

    ```bash
    kubectl apply -f grafana.yaml --namespace=my-grafana
    ```

1. 상태를 확인하려면 다음 명령을 실행합니다.

    ```bash
    # first check the rollout status
    kubectl rollout status deployment grafana --namespace=my-grafana

    # then check the deployment and configMap information
    kubectl get all --namespace=my-grafana
    ```

1. 이를 확인하려면 제공된 IP:Port를 사용하여 브라우저에서 Grafana UI에 접근합니다.

    Grafana 로그인 페이지가 나타납니다.

1. Grafana에 로그인하려면 사용자 이름과 비밀번호에 모두 `admin`을 입력합니다.

1. **Server Admin > Settings**로 이동한 다음 log를 검색합니다.

    수준이 디버그 모드로 표시되어야 합니다.

### --dry-run 명령 사용하기

Kubernetes `--dry-run` 명령을 사용하면 수정 엔드포인트로 요청을 보내 요청이 성공했을지 판단할 수 있습니다.

드라이 런을 수행하면 오류나 의도하지 않은 결과를 발생하기 전에 발견하는 데 유용합니다. 자세한 내용은 [Kubernetes Dry-run](https://github.com/kubernetes/enhancements/blob/master/keps/sig-api-machinery/576-dry-run/README.md)을 참고하세요.

예:

다음 예제는 새 이미지 버전을 사용하거나 새 레이블을 추가하는 등 `grafana.yaml`을 변경하고 구문 오류나 충돌이 있는지 확인하려고 할 때 드라이 런을 수행하는 방법을 보여 줍니다.

드라이 런을 수행하려면 다음 명령을 실행합니다.

```bash
kubectl apply -f grafana.yaml --dry-run=server --namespace=grafana
```

오류가 없으면 출력은 다음과 비슷합니다.

```bash
persistentvolumeclaim/grafana-pvc unchanged (server dry run)
deployment.apps/grafana unchanged (server dry run)
service/grafana unchanged (server dry run)
```

오류나 경고가 있으면 터미널에 표시됩니다.

## Grafana 제거하기

Grafana 배포 오브젝트 중 무엇이든 제거하려면 `kubectl delete command`를 사용합니다.

1. Grafana 배포 전체를 제거하려면 다음 명령을 실행합니다.

    ```bash
    kubectl delete -f grafana.yaml --namespace=my-grafana
    ```

    이 명령은 deployment, persistentvolumeclaim, service 오브젝트를 삭제합니다.

1. ConfigMap을 삭제하려면 다음 명령을 실행합니다.

    ```bash
    kubectl delete configmap ge-config --namespace=my-grafana
    ```

## Kubernetes에 Grafana Enterprise 배포하기

Grafana Enterprise를 배포하는 과정은 라이선스 파일을 추가하는 데 필요한 추가 단계를 제외하면 앞의 과정과 거의 같습니다.

### Grafana Enterprise 라이선스 얻기

Grafana Enterprise를 실행하려면 유효한 라이선스가 필요합니다.
라이선스를 얻으려면 [Grafana Labs 담당자에게 문의](https://grafana.com/contact?about=grafana-enterprise)하세요.
이 주제에서는 `license.jwt` 파일에 유효한 라이선스가 있다고 가정합니다.
라이선스를 이 주제의 뒷부분에서 사용할 수 있는 URL과 연결하세요.

### 라이선스 시크릿 만들기

다음 명령을 사용하여 라이선스 파일로 Kubernetes 시크릿을 만듭니다.

```bash
kubectl create secret generic ge-license --from-file=/path/to/your/license.jwt
```

### Grafana Enterprise 설정 만들기

1. `grafana.ini`라는 이름으로 Grafana 설정 파일을 만듭니다.

1. 만든 파일에 다음 YAML 내용을 붙여 넣습니다.

    ```yaml
    [enterprise]
    license_path = /etc/grafana/license/license.jwt
    [server]
    root_url =/your/license/root/url
    ```

1. `root_url` 필드를 제공받은 라이선스와 연결된 url로 업데이트합니다.

### Grafana Enterprise 설정을 위한 Configmap 만들기

다음 명령으로 `grafana.ini` 파일에서 Kubernetes Configmap을 만듭니다.

```bash
kubectl create configmap ge-config --from-file=/path/to/your/grafana.ini
```

### Grafana Enterprise Kubernetes 매니페스트 만들기

1. `grafana.yaml` 파일을 만들고 다음 내용을 복사해 붙여 넣습니다.

    다음 YAML은 Grafana 설정 파일이 들어 있는 Configmap과 라이선스가 있는 시크릿에 대한 참조가 추가된 점을 제외하면 Grafana 설치에 사용하는 것과 같습니다.

    ```yaml
    ---
    apiVersion: v1
    kind: PersistentVolumeClaim
    metadata:
      name: grafana-pvc
    spec:
      accessModes:
        - ReadWriteOnce
      resources:
        requests:
          storage: 1Gi
    ---
    apiVersion: apps/v1
    kind: Deployment
    metadata:
      labels:
        app: grafana
      name: grafana
    spec:
      selector:
        matchLabels:
          app: grafana
      template:
        metadata:
          labels:
            app: grafana
        spec:
          securityContext:
            fsGroup: 472
            supplementalGroups:
              - 0
          containers:
            - image: grafana/grafana-enterprise:latest
              imagePullPolicy: IfNotPresent
              name: grafana
              ports:
                - containerPort: 3000
                  name: http-grafana
                  protocol: TCP
              readinessProbe:
                failureThreshold: 3
                httpGet:
                  path: /robots.txt
                  port: 3000
                  scheme: HTTP
                initialDelaySeconds: 10
                periodSeconds: 30
                successThreshold: 1
                timeoutSeconds: 2
              resources:
                limits:
                  memory: 4Gi
                requests:
                  cpu: 100m
                  memory: 2Gi
              volumeMounts:
                - mountPath: /var/lib/grafana
                  name: grafana-pv
                - mountPath: /etc/grafana
                  name: ge-config
                - mountPath: /etc/grafana/license
                  name: ge-license
          volumes:
            - name: grafana-pv
              persistentVolumeClaim:
                claimName: grafana-pvc
            - name: ge-config
              configMap:
                name: ge-config
            - name: ge-license
              secret:
                secretName: ge-license
    ---
    apiVersion: v1
    kind: Service
    metadata:
      name: grafana
    spec:
      ports:
        - port: 3000
          protocol: TCP
          targetPort: http-grafana
      selector:
        app: grafana
      sessionAffinity: None
      type: LoadBalancer
    ```

    !!! caution

        Service에서 `LoadBalancer`를 사용하면 클라우드 플랫폼과 네트워크 설정에 따라 Grafana 인스턴스가 인터넷에 노출될 수 있습니다. 이 위험을 없애려면 `ClusterIP`를 사용하여 Grafana가 배포된 클러스터 안에서만 접근할 수 있도록 제한하세요.

1. 매니페스트를 Kubernetes API 서버로 보내려면 다음 명령을 실행합니다.
    `kubectl apply -f grafana.yaml`

1. 매니페스트가 전송되었는지 확인하려면 다음 명령을 실행합니다.
    `kubectl port-forward service/grafana 3000:3000`

1. 브라우저에서 `localhost:3000`으로 이동합니다.

    Grafana 로그인 페이지가 보여야 합니다.

1. 로그인하려면 사용자 이름과 비밀번호에 모두 `admin`을 사용합니다.
1. 엔터프라이즈 라이선스로 작업 중인지 확인하려면 페이지 맨 아래로 스크롤합니다. 여기에 `Enterprise (Licensed)`가 보여야 합니다.
