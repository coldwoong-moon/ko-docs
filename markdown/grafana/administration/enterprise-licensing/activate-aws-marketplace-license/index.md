<!-- 원문: https://grafana.com/docs/grafana/latest/administration/enterprise-licensing/activate-aws-marketplace-license/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# AWS Marketplace에서 구매한 Grafana Enterprise 라이선스 활성화하기

AWS Marketplace는 AWS 고객이 Grafana Enterprise 버전 8.3.0 이상의 라이선스를 구매하고 관리할 수 있는 편리한 곳입니다.

- [EKS에서 AWS Marketplace의 Grafana Enterprise 라이선스 활성화하기](activate-license-on-eks/index.md)
- [ECS에서 AWS Marketplace의 Grafana Enterprise 라이선스 활성화하기](activate-license-on-ecs/index.md)
- [AWS 외부에 배포된 인스턴스에서 AWS의 Grafana Enterprise 라이선스 활성화하기](activate-license-on-instance-outside-aws/index.md)
- [AWS Marketplace에서 Grafana Enterprise 라이선스 관리하기](manage-license-in-aws-marketplace/index.md)
- [AWS Marketplace Grafana Enterprise 라이선스 이전하기](transfer-ge-license/index.md)

Grafana Enterprise는 다음과 같은 방법으로 배포할 수 있습니다.

- ECS, EKS, EC2 같은 AWS 서비스를 사용
- AWS 외부의 인스턴스에 배포

어느 경우든 Grafana Enterprise의 관측 가능성 기능을 활용하려면 AWS Marketplace에서 구매한 Grafana Enterprise 라이선스를 활성화해야 합니다. AWS Marketplace를 통해 구매한 Grafana Enterprise 라이선스에는 Grafana Labs에서 직접 구매한 Grafana Enterprise 라이선스와 같은 [제한 사항](../index.md#license-restrictions)이 적용됩니다.

> Grafana Labs에서 직접 라이선스를 구매하거나 다른 Grafana 제품에 대해 자세히 알아보려면 [Grafana Labs 담당자에게 문의](https://grafana.com/contact?about=grafana-enterprise)하세요.

## 시작하기 전에

AWS 고객으로 가입하세요. AWS 고객만 AWS Marketplace를 통해 서비스를 구매할 수 있습니다. AWS 고객이 되는 방법에 대해 자세히 알아보려면 [AWS 가입](https://portal.aws.amazon.com/billing/signup#/start)을 참고하세요.
