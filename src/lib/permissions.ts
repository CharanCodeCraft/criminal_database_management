export type Role = "ADMIN" | "OPERATOR";

export interface Permission {
  canViewCriminals: boolean;
  canAddCriminal: boolean;
  canEditCriminal: boolean;
  canDeleteCriminal: boolean;
  canViewFIRs: boolean;
  canAddFIR: boolean;
  canEditFIR: boolean;
  canDeleteFIR: boolean;
  canViewOperators: boolean;
  canAddOperator: boolean;
  canEditOperator: boolean;
  canDeleteOperator: boolean;
  canViewDashboard: boolean;
}

export function getPermissions(role: Role): Permission {
  if (role === "ADMIN") {
    return {
      canViewCriminals: true,
      canAddCriminal: true,
      canEditCriminal: true,
      canDeleteCriminal: true,
      canViewFIRs: true,
      canAddFIR: true,
      canEditFIR: true,
      canDeleteFIR: true,
      canViewOperators: true,
      canAddOperator: true,
      canEditOperator: true,
      canDeleteOperator: true,
      canViewDashboard: true,
    };
  }

  // OPERATOR permissions (limited)
  return {
    canViewCriminals: true,
    canAddCriminal: true,
    canEditCriminal: false, // Can't edit
    canDeleteCriminal: false, // Can't delete
    canViewFIRs: true,
    canAddFIR: true,
    canEditFIR: false, // Can't edit
    canDeleteFIR: false, // Can't delete
    canViewOperators: false, // Can't view other operators
    canAddOperator: false,
    canEditOperator: false,
    canDeleteOperator: false,
    canViewDashboard: true,
  };
}

export function hasPermission(role: Role, permission: keyof Permission): boolean {
  const permissions = getPermissions(role);
  return permissions[permission];
}
