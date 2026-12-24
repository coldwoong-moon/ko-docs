<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/rbac-grafana-provisioning/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana로 RBAC 프로비저닝하기

!!! note

    자체 관리형 인스턴스용 [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)에서 사용할 수 있습니다. 이 기능은 Grafana Cloud에서 사용할 수 없습니다.

`provisioning/access-control/` 디렉터리에 하나 이상의 YAML 설정 파일을 추가하여 [사용자 지정 역할](../manage-rbac-roles/index.md#create-custom-roles-using-provisioning)을 만들고 변경하고 제거할 수 있으며, [기본 역할 할당](../assign-rbac-roles/index.md#assign-a-fixed-role-to-a-basic-role-using-provisioning)을 만들거나 제거할 수 있습니다.

이 방법은 Grafana가 실행 중인 파일 시스템에 접근해야 하므로 자체 관리형 Grafana 인스턴스에서만 사용할 수 있습니다. Grafana Cloud에서 RBAC를 프로비저닝하려면 [Terraform](../rbac-terraform-provisioning/index.md) 또는 [HTTP API](../../../../developer-resources/api-reference/http-api/api-legacy/access_control.md#create-and-manage-custom-roles)를 사용하세요.

Grafana는 시작 중에 프로비저닝을 수행합니다. 설정 파일을 변경한 뒤 런타임에 다시 불러올 수 있습니다. 변경 사항을 적용하기 위해 Grafana 서버를 다시 시작할 필요는 없습니다.

**시작하기 전에:**

- Grafana가 실행 중인 서버의 파일에 접근할 수 있는지 확인합니다.

**프로비저닝을 사용하여 RBAC 역할을 관리하고 할당하려면 다음과 같이 합니다.**

1. Grafana 서버에 로그인합니다.

1. Grafana 프로비저닝 폴더를 찾습니다.

1. 다음 폴더에 새 YAML을 만듭니다: **provisioning/access-control**. 예를 들면 `provisioning/access-control/custom-roles.yml`입니다.

1. 설정 파일에 RBAC 프로비저닝 세부 정보를 추가합니다.

    방법은 [RBAC 역할 관리하기](../manage-rbac-roles/index.md)와 [RBAC 역할 할당하기](../assign-rbac-roles/index.md)를 참고하세요.

    프로비저닝 파일의 전체 예제는 [역할 프로비저닝 파일 예제](#example-role-configuration-file-using-grafana-provisioning)를 참고하세요.

1. 프로비저닝 설정 파일을 다시 불러옵니다.

    런타임에 프로비저닝 설정을 다시 불러오는 방법에 대한 자세한 내용은 [프로비저닝 설정 다시 불러오기](../../../../developer-resources/api-reference/http-api/api-legacy/admin.md#reload-provisioning-configurations)를 참고하세요.

## Grafana 프로비저닝을 사용한 역할 설정 파일 예제

다음 예제는 아래 작업을 수행하는 전체 YAML 설정 파일을 보여 줍니다.

- 사용자 지정 역할 만들기
- 사용자 지정 역할 삭제하기
- 기본 역할 권한 업데이트하기
- 팀에 역할 할당하기
- 팀에 대한 역할 할당 취소하기

### 예제

```yaml
---
# config file version
apiVersion: 2

# <list> list of roles to insert/update/delete
roles:
  # <string, required> name of the role you want to create or update. Required.
  - name: 'custom:users:writer'
    # <string> uid of the role. Has to be unique for all orgs.
    uid: customuserswriter1
    # <string> description of the role, informative purpose only.
    description: 'Create, read, write users'
    # <int> version of the role. Has to be greater than the stored role version to apply updates. Increase by 1 when you change the role.
    version: 2
    # <int> org id. Defaults to Grafana's default if not specified.
    orgId: 1
    # <list> list of the permissions granted by this role.
    permissions:
      # <string, required> action allowed.
      - action: 'users:read'
        #<string> scope it applies to.
        scope: 'users:*'
      - action: 'users:write'
        scope: 'users:*'
      - action: 'users:create'
      # NOTE: the `datasources:query` action implies `datasources:read`
      # Optional `datasourceType` for scopes `datasources:uid:<DATASOURCE_UID>`.
      # If you omit it, Grafana resolves the plugin type from the data source when this file is provisioned.
      # It is required if there are two datasources with the same uid.
      - action: 'datasources:query'
        scope: 'datasources:uid:loki-uid-here'
        datasourceType: loki
  - name: 'custom:global:users:reader'
    # <bool> overwrite org id and creates a global role.
    global: true
    # <string> state of the role. Defaults to 'present'. If 'absent', role will be deleted.
    state: 'absent'
    # <bool> force deletion revoking all grants of the role.
    force: true
  - uid: 'basic_editor'
    # <bool> always apply the specified changes to the role, regardless of the role version in the database
    overrideRole: true
    global: true
    # <list> list of roles to copy permissions from.
    from:
      - uid: 'basic_editor'
        global: true
      - name: 'fixed:users:writer'
        global: true
    # <list> list of the permissions to add/remove on top of the copied ones.
    permissions:
      - action: 'users:read'
        scope: 'users:*'
      - action: 'users:write'
        scope: 'users:*'
        # <string> state of the permission. Defaults to 'present'. If 'absent', the permission will be removed.
        state: absent

# <list> list role assignments to teams to create or remove.
teams:
  # <string, required> name of the team you want to assign roles to. Required.
  - name: 'Users writers'
    # <int> org id. Will default to Grafana's default if not specified.
    orgId: 1
    # <list> list of roles to assign to the team
    roles:
      # <string> uid of the role you want to assign to the team.
      - uid: 'customuserswriter1'
        # <int> org id. Will default to Grafana's default if not specified.
        orgId: 1
      # <string> name of the role you want to assign to the team.
      - name: 'fixed:users:writer'
        # <bool> overwrite org id to specify the role is global.
        global: true
        # <string> state of the assignment. Defaults to 'present'. If 'absent', the assignment will be revoked.
        state: absent
```

## 유용한 링크

[Terraform으로 RBAC 설정 프로비저닝하기](../rbac-terraform-provisioning/index.md)

[Grafana 프로비저닝](../../../provisioning/index.md)
