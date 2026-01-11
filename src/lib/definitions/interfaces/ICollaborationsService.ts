import "server-only";
import {
  CollaborationProjectOutput,
  CollaboratorOutput,
  NewCollaborationInput,
} from "../types/collaborationsType";

export default interface ICollaborationsService {
  /**
   * Creates a new collaboration
   * @param projectOwnerId
   * @param collaboration
   * @param projectName
   */
  addCollaboration(
    projectOwnerId: number,
    collaboration: NewCollaborationInput,
    projectName: string
  ): Promise<{ id: number }[]>;

  /**
   * Gets list of collaborator by project ID
   * @param projectId
   */
  getListOfCollaborators(projectId: number): Promise<CollaboratorOutput[]>;

  /**
   * Gets list of collaboration project by user ID
   * @param userId
   * @param page
   */
  getListOfCollaborationProjects(
    userId: number,
    page?: number
  ): Promise<CollaborationProjectOutput[]>;

  /**
   * Gets total numbers
   * @param userId
   */
  getTotalListOfCollaborationProjects(userId: number): Promise<number>;

  /**
   * Deletes a collaboration of project
   * @param projectId
   * @param userId
   */
  deleteCollaboration(
    projectId: number,
    userId: number
  ): Promise<{ id: number }[]>;

  /**
   * Verifies if there is a collaboration with other user
   * @param projectId
   * @param userId
   */
  verifyCollaboration(
    projectId: number,
    userId: number
  ): Promise<{ id: number }[]>;
}
