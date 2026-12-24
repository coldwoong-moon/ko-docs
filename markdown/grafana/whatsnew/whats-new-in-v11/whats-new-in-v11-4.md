<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v11/whats-new-in-v11-4/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v11.4의 새로운 기능

Grafana 11.4를 소개합니다! 이번 릴리스는 AWS와 협력하여 만든 새로운 기능 하나를 담은 특별 릴리스입니다. Opensearch PPL과 Opensearch SQL이라는 두 가지 쿼리 언어를 추가로 사용하여 로그를 쿼리할 수 있도록 Cloudwatch를 개선했습니다. 또한 자주 사용하는 쿼리 예시, 쿼리 편집기의 구문 강조, 복잡한 쿼리를 위한 자동 완성 제안을 제공하여 쿼리 환경도 개선했습니다. 이 새로운 기능을 자세히 알아보려면 계속 읽어 보세요.

이번 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v11.4로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](../../upgrade-guide/upgrade-v11/upgrade-v11.4/index.md)를 확인하세요.

## PPL과 SQL로 Cloudwatch Logs Insights 쿼리하기

*Grafana의 모든 에디션에서 정식 출시*

이제 AWS CloudWatch 데이터 소스 플러그인이 로그 검색을 위한 두 가지 새로운 쿼리 언어인 OpenSearch PPL과 OpenSearch SQL을 제공합니다. AWS CloudWatch Logs Insights를 쿼리할 때 더 익숙한 쿼리 언어를 선택하고 각 언어의 고유한 기능(SQL JOIN 명령 등)을 활용할 수 있어 유연성이 높아졌습니다. 이미 지원되던 **Logs Insights QL** 옵션과 함께, 추가된 쿼리 언어 옵션을 새로운 **Query language** 드롭다운 목록에서 찾을 수 있습니다.

[그림: 열려 있는 CloudWatch 로그 Explore 쿼리 언어 드롭다운 목록](https://grafana.com/media/docs/grafana/data-sources/screenshot-awscw-query-languages-v11.4.png)

또한 구문 강조를 지원하고 입력하는 동안 제안을 제공하도록 쿼리 편집기를 업데이트하여 복잡한 쿼리를 더 간단하게 작성할 수 있습니다. 로그 그룹을 선택하면 제안에 [검색된 필드](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_AnalyzeLogData-discoverable-fields.html)도 포함됩니다.

어디서부터 시작해야 할지 잘 모르겠나요? 가장 자주 사용하는 쿼리로 **CloudWatch Logs 치트 시트**도 업데이트했으므로, 쿼리를 붙여넣고 필요에 꼭 맞게 수정할 수 있습니다. 예시 쿼리 중 하나를 클릭하면 쿼리 입력 필드가 미리 채워집니다.

[그림: 도움말 아이콘이 강조 표시된 CloudWatch Logs 치트 시트](https://grafana.com/media/docs/grafana/data-sources/screenshot-cwl-cheat-sheet-v11.4.png)

OpenSearch PPL과 SQL에서 지원되는 전체 명령 목록은 [Cloudwatch Logs Insights 문서](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_AnalyzeLogData_Languages.html)를 참고하세요.

[동영상](https://www.youtube.com/watch?v=g1BfokyzF4Q)
