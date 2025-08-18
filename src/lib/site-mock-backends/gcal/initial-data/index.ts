import _ from "lodash";
import { GCalStoreData } from "../types";
import { createGCalDataset } from "./generate";
import { GCalStoreDataParamsSchema } from "./generate/types";
import { anthropicUser, userPreferences } from "./user";
import { anthropicUsers } from "./users";
import { getCalendars } from "./calendars";
import { createEvents } from "./events";
import datasetProjectManagerGoogle from "./datasets/project-manager-google.json";
import datasetSalesDevelopmentRepresentativeSalesforce from "./datasets/sales-development-representative-salesforce.json";
import datasetStaffEngineerWeightsAndBiases from "./datasets/staff-engineer-weights-and-biases.json";
import { mockNow } from "@/lib/site-utils/time";
import { GetInitialDataParams } from "@/types/sites";

export const getInitialGCalData = _.memoize(
  async ({
    dataset = `default`,
    mini = false,
  }: GetInitialDataParams = {}): Promise<GCalStoreData> => {
    const params = getDatasetParams(dataset);
    if (params != null) {
      return createGCalDataset(
        GCalStoreDataParamsSchema.strict().parse(params),
        mini,
      );
    }

    const user = anthropicUser;
    const users = anthropicUsers;
    const calendars = getCalendars(users);
    return {
      calendars,
      events: createEvents(users, mini),
      user,
      users,
      defaultCalendarId: "primary",
      userPreferences,
      meetingWithIds: [],
      view: "week",
      activeDate: mockNow().toFormat("yyyy-MM-dd"),
    };
  },
  ({ dataset = `default`, mini = false } = {}) => `${dataset}-${mini}`,
);

function getDatasetParams(dataset: string): unknown {
  switch (dataset) {
    case `project-manager-google`:
      return datasetProjectManagerGoogle;
    case `sales-development-representative-salesforce`:
      return datasetSalesDevelopmentRepresentativeSalesforce;
    case `staff-engineer-weights-and-biases`:
      return datasetStaffEngineerWeightsAndBiases;
    default:
      return null;
  }
}
