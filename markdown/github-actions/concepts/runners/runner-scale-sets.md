<!-- 원문: https://docs.github.com/en/actions/concepts/runners/runner-scale-sets | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 러너 스케일 세트

러너 스케일 세트가 무엇이고 Actions Runner Controller와 어떻게 상호 작용하는지 알아봅니다.

## 러너 스케일 세트 소개

러너 스케일 세트는 GitHub Actions의 작업을 할당받을 수 있는 동종 러너의 그룹입니다. 러너 스케일 세트가 소유한 활성 러너의 수는 Actions Runner Controller(ARC) 같은 러너 자동 확장 솔루션으로 제어할 수 있습니다.

러너 그룹을 사용해 러너 스케일 세트를 관리할 수 있습니다. 자체 호스팅 러너와 마찬가지로 기존 러너 그룹에 러너 스케일 세트를 추가할 수 있습니다. 하지만 러너 스케일 세트는 한 번에 하나의 러너 그룹에만 속할 수 있습니다. 러너 스케일 세트에는 레이블이 둘 이상 있을 수 있으며, 워크플로는 `runs-on`에서 이름이나 레이블로 스케일 세트를 지정할 수 있습니다. 여러 레이블 지원은 Actions Runner Controller 0.14.0에서 추가되었습니다.

러너 스케일 세트에 작업을 할당하려면 러너 스케일 세트의 이름을 참조하도록 워크플로를 구성해야 합니다. 자세한 내용은 [워크플로에서 Actions Runner Controller 러너 사용하기](../../how-tos/manage-runners/use-actions-runner-controller/use-arc-in-a-workflow.md)를 참고하세요.

## 법적 고지

일부 내용은 Apache-2.0 라이선스에 따라 https://github.com/actions/actions-runner-controller/ 에서 가져와 수정했습니다.

```text
Copyright 2019 Moto Ishizawa

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```

## 다음 단계

- 개념으로서의 Actions Runner Controller에 대한 자세한 내용은 [Actions Runner Controller](actions-runner-controller.md)를 참고하세요.
- 러너 그룹에 대해 알아보려면 [그룹으로 자체 호스팅 러너 접근 관리하기](../../how-tos/manage-runners/self-hosted-runners/manage-access.md)를 참고하세요.
