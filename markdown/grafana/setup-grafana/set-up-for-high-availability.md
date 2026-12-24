<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/set-up-for-high-availability/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 고가용성을 위한 Grafana 설정하기

!!! note

    Grafana 고가용성 구성에서 중복 경보를 방지하려면 추가 단계가 필요합니다.

    자세한 내용은 [Alerting 고가용성](#alerting-high-availability)을 참고하세요.

Grafana는 기본적으로 내장된 sqlite3 데이터베이스를 사용하여 사용자, 대시보드, 기타 영구 데이터를 저장합니다. 고가용성을 위해서는 공유 데이터베이스를 사용하여 이 데이터를 저장해야 합니다. 공유 데이터베이스로는 MySQL 또는 Postgres를 사용할 수 있습니다.

<div class="text-center">
<img src="https://grafana.com/static/img/docs/tutorials/grafana-high-availability.png"  max-width= "800px" class="center" />
</div>

## 아키텍처

Grafana 고가용성 환경은 부하 분산 리버스 프록시가 서비스하는 둘 이상의 Grafana 서버(클러스터 노드)로 구성됩니다. 클러스터는 로드 밸런서가 노드 간에 트래픽을 할당하고 장애가 발생하면 살아 있는 노드로 트래픽을 다시 할당하는 액티브-액티브 아키텍처를 사용합니다. 공유 클러스터 호스트 이름에 응답하는 리스너로 로드 밸런서를 설정해야 합니다. 공유 이름은 사용자가 Grafana에 접근할 때 사용하는 호스트 이름입니다.

사용하기 쉽도록 로드 밸런서가 SSL 종료를 제공하도록 설정하는 것이 좋습니다. 공유 Grafana 데이터베이스가 세션 정보를 추적하므로 로드 밸런서가 세션 어피니티 서비스를 제공할 필요는 없습니다. 로드 밸런서의 설정과 운영에 대한 자세한 내용은 해당 로드 밸런서의 문서를 참고하세요.

## 시작하기 전에

다음 작업을 완료하기 전에 MySQL 또는 Postgres 데이터베이스를 고가용성으로 설정하세요. MySQL 또는 Postgres 데이터베이스를 고가용성으로 설정하는 방법은 이 안내의 범위를 벗어나지만, 각 데이터베이스에 대한 안내를 온라인에서 찾을 수 있습니다.

## 여러 Grafana 서버가 같은 데이터베이스를 사용하도록 설정하기

Postgres 또는 MySQL 데이터베이스를 사용할 수 있게 되면 여러 Grafana 인스턴스가 공유 백엔드 데이터베이스를 사용하도록 설정할 수 있습니다. Grafana에는 기본 설정 파일과 사용자 지정 설정 파일이 있으며, [[database]](configure-grafana/index.md#database)에 설명된 대로 사용자 지정 설정 파일을 업데이트하여 데이터베이스 설정을 업데이트할 수 있습니다. 공유 데이터베이스를 사용하도록 설정하면 여러 Grafana 인스턴스가 모든 장기 데이터를 그 데이터베이스에 저장합니다.

## Grafana Enterprise 전용: Grafana 서버에 라이선스 적용하기

Grafana Enterprise를 사용한다면 다음과 같이 합니다.

1. 클러스터의 공유 호스트 이름으로 라이선스 토큰을 받습니다.
1. 클러스터의 공유 호스트 이름을 반영하도록 각 노드의 `grafana.ini` 설정 파일에서 [`root_url`](configure-grafana/index.md#root_url) 설정을 편집합니다.
1. 평소처럼 라이선스 키를 설치합니다. 라이선스 키 설치에 대한 자세한 내용은 [Grafana 인스턴스에 라이선스 추가하기](../administration/enterprise-licensing/index.md#step-2-add-your-license-to-a-grafana-instance)를 참고하세요.

## Alerting 고가용성

Grafana Alerting은 고가용성 모드를 제공합니다. 이 모드는 모든 서버에서 모든 경보를 실행하고 경보마다 알림을 한 번만 전송하여 레거시 대시보드 경보의 의미 체계를 유지합니다. 서버 간 부하 분산은 현재 지원되지 않습니다.

Alerting 고가용성 설정에 대한 자세한 내용과 안내는 [Alerting 고가용성 활성화하기](../alerting/set-up/configure-high-availability/index.md)를 참고하세요.

**레거시 대시보드 경보**

레거시 Grafana Alerting은 제한된 형태의 고가용성을 지원합니다. 이 모델에서는 여러 서버를 실행할 때 경보 알림의 중복이 제거됩니다. 즉, 모든 경보가 모든 서버에서 실행되지만 경보 알림은 경보마다 한 번만 전송됩니다. Grafana는 서버 간 부하 분산을 지원하지 않습니다.

## 통합 저장소 감시

기본적으로 각 Grafana 서버는 공유 데이터베이스를 폴링하여 다른 서버가 기록한 변경 사항을 알아냅니다.
대규모 클러스터에서는 이 폴링이 데이터베이스에 상당한 부하를 더합니다.
Grafana 13.4 이상에서는 내장 NATS 메시지 버스를 켜서 서버가 서로에게 쓰기를 알리도록 할 수 있습니다.
자세한 내용은 [고가용성을 위한 NATS 설정하기](set-up-nats-for-high-availability.md)를 참고하세요.

## Grafana Live

Grafana Live는 고가용성 구성에서 제한적으로 작동합니다. 자세한 내용은 [Grafana Live HA 구성 설정하기](set-up-grafana-live.md#configure-grafana-live-ha-setup)를 참고하세요.

## 사용자 세션

Grafana는 기본적으로 데이터베이스를 사용하는 인증 토큰 전략을 사용합니다. 따라서 사용자가 각 서버에 로그인하지 않아도 로드 밸런서가 사용자를 어느 Grafana 서버로든 보낼 수 있습니다.
