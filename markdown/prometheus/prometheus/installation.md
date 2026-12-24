<!-- 원문: https://prometheus.io/docs/prometheus/latest/installation/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설치

## 미리 컴파일된 바이너리 사용하기

대부분의 공식 Prometheus 구성 요소에 대해 미리 컴파일된 바이너리를 제공합니다. 사용할 수 있는 모든 버전의 목록은 [다운로드 섹션](https://prometheus.io/download)을 확인하세요.

## 소스에서 빌드하기

소스에서 Prometheus 구성 요소를 빌드하려면 해당 저장소의 `Makefile` 타깃을 참고하세요.

## Docker 사용하기

모든 Prometheus 서비스는 [Quay.io](https://quay.io/repository/prometheus/prometheus)나 [Docker Hub](https://hub.docker.com/r/prom/prometheus/)에서 Docker 이미지로 제공됩니다.

Docker에서 Prometheus를 실행하는 것은 `docker run -p 9090:9090 prom/prometheus`만큼 간단합니다. 이 명령은 샘플 설정으로 Prometheus를 시작하고 9090 포트에 노출합니다.

Prometheus 이미지는 실제 메트릭을 저장하는 데 볼륨을 사용합니다. 프로덕션 배포에서는 Prometheus를 업그레이드할 때 데이터를 쉽게 관리할 수 있도록 [이름 있는 볼륨](https://docs.docker.com/storage/volumes/)을 사용하는 것이 매우 좋습니다.

### 명령줄 매개변수 설정하기

Docker 이미지는 여러 기본 명령줄 매개변수와 함께 시작되며, 이는 [Dockerfile](https://github.com/prometheus/prometheus/blob/main/Dockerfile)에서 확인할 수 있습니다(링크는 사용 중인 버전에 맞게 조정하세요).

`docker run` 명령에 명령줄 매개변수를 더 추가하려면, 기본 매개변수가 덮어써지므로 직접 다시 추가해야 합니다.

### 볼륨과 바인드 마운트

직접 만든 설정을 제공하는 방법은 여러 가지가 있습니다. 다음은 두 가지 예입니다.

다음을 실행해 호스트의 `prometheus.yml`을 바인드 마운트합니다.

```bash
docker run \
    -p 9090:9090 \
    -v /path/to/prometheus.yml:/etc/prometheus/prometheus.yml \
    prom/prometheus
```

또는 다음을 실행해 `prometheus.yml`이 들어 있는 디렉터리를 `/etc/prometheus`에 바인드 마운트합니다.

```bash
docker run \
    -p 9090:9090 \
    -v /path/to/config:/etc/prometheus \
    prom/prometheus
```

### Prometheus 데이터 저장하기

Prometheus 데이터는 컨테이너 안의 `/prometheus` 디렉터리에 저장되므로, 컨테이너가 다시 시작될 때마다 데이터가 지워집니다. 데이터를 저장하려면 컨테이너에 영구 스토리지(또는 바인드 마운트)를 설정해야 합니다.

영구 스토리지로 Prometheus 컨테이너를 실행합니다.

```bash
# Create persistent volume for your data
docker volume create prometheus-data
# Start Prometheus container
docker run \
    -p 9090:9090 \
    -v /path/to/prometheus.yml:/etc/prometheus/prometheus.yml \
    -v prometheus-data:/prometheus \
    prom/prometheus
```

### 사용자 정의 이미지

호스트에서 파일을 관리하고 바인드 마운트하는 것을 피하려면 설정을 이미지에 포함할 수 있습니다. 이 방법은 설정 자체가 비교적 정적이고 모든 환경에서 같을 때 잘 작동합니다.

이를 위해 다음과 같은 Prometheus 설정과 `Dockerfile`이 있는 새 디렉터리를 만듭니다.

```Dockerfile
FROM prom/prometheus
ADD prometheus.yml /etc/prometheus/
```

이제 빌드하고 실행합니다.

```bash
docker build -t my-prometheus .
docker run -p 9090:9090 my-prometheus
```

더 고급 옵션은 시작할 때 도구를 사용해 설정을 동적으로 렌더링하거나, 데몬이 주기적으로 업데이트하게 하는 것입니다.

## 구성 관리 시스템 사용하기

구성 관리 시스템을 사용하는 편을 선호한다면 다음 서드 파티 기여물에 관심이 있을 수 있습니다.

### Ansible

* [prometheus-community/ansible](https://github.com/prometheus-community/ansible)

### Chef

* [rayrod2030/chef-prometheus](https://github.com/rayrod2030/chef-prometheus)

### Puppet

* [puppet/prometheus](https://forge.puppet.com/puppet/prometheus)

### SaltStack

* [saltstack-formulas/prometheus-formula](https://github.com/saltstack-formulas/prometheus-formula)
